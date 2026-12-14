import useApiQuery from "@/hooks/fetching/useApiQuery";
import useMutationQuery from "@/hooks/fetching/useMutationQuery";
import { showErrorNoti, showSuccessNoti } from "@/utils/notifications-helper";
import {
  promotionPrice,
  type AssignPromotionItemsRequest,
  type PromotableProduct,
  type PromotableProductType,
  type PromotionDetail,
} from "@repo/shared";
import { useDebouncedValue } from "@mantine/hooks";
import { useMemo, useState } from "react";
import { PROMOTION_KEYS } from "@/app/[locale]/(dashboard)/dashboard/promotion/promotions/utils/promotion";

export type TTypeFilter = "all" | PromotableProductType;

export type TPickerRow = PromotableProduct & {
  /** Already in this promotion (assigning it again is a no-op). */
  inThisPromotion: boolean;
  /** Other live/upcoming promotions holding it. */
  otherPromotions: { id: string; name: string }[];
  /** Price under this promotion. */
  promoPrice: number;
};

// Module-level so react-query doesn't see a new function every render.
const selectProducts = (res: { data: PromotableProduct[] }) => res?.data ?? [];

const useContainer = ({
  promotion,
  onClose,
}: {
  promotion: PromotionDetail;
  onClose: () => void;
}) => {
  const [type, setType] = useState<TTypeFilter>("all");
  const [search, setSearch] = useState("");
  const [debouncedSearch] = useDebouncedValue(search.trim().toLowerCase(), 150);
  const [hideAssigned, setHideAssigned] = useState(true);
  const [selected, setSelected] = useState<Set<string>>(() => new Set());

  // Every type in one cached request; type/search filter on the client.
  const { data: products = [], isLoading } = useApiQuery<
    { data: PromotableProduct[] },
    PromotableProduct[]
  >({
    url: "dashboard/promotion/products",
    key: [PROMOTION_KEYS.products],
    select: selectProducts,
    staleTime: 60_000,
  });

  const rows = useMemo<TPickerRow[]>(
    () =>
      products.map((p) => ({
        ...p,
        inThisPromotion: p.promotions.some((x) => x.id === promotion.id),
        otherPromotions: p.promotions.filter((x) => x.id !== promotion.id),
        promoPrice: promotionPrice(p.price, promotion),
      })),
    [products, promotion],
  );

  const visibleRows = useMemo(
    () =>
      rows.filter(
        (r) =>
          (type === "all" || r.type === type) &&
          (!hideAssigned || !r.inThisPromotion || selected.has(r.id)) &&
          (!debouncedSearch ||
            r.title.toLowerCase().includes(debouncedSearch) ||
            r.category?.toLowerCase().includes(debouncedSearch)),
      ),
    [rows, type, hideAssigned, selected, debouncedSearch],
  );

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const allVisibleSelected =
    visibleRows.length > 0 && visibleRows.every((r) => selected.has(r.id));
  const toggleAllVisible = () =>
    setSelected((prev) => {
      const next = new Set(prev);
      for (const r of visibleRows) {
        if (allVisibleSelected) next.delete(r.id);
        else next.add(r.id);
      }
      return next;
    });

  const { mutate, isPending } = useMutationQuery<
    { data: { assigned: number } },
    AssignPromotionItemsRequest
  >({
    url: `dashboard/promotion/${promotion.id}/items`,
    invalidateKeys: [
      [PROMOTION_KEYS.detail, promotion.id],
      PROMOTION_KEYS.list,
      PROMOTION_KEYS.products,
    ],
  });

  const conflictCount = rows.filter(
    (r) => selected.has(r.id) && r.otherPromotions.length > 0,
  ).length;

  const submit = () => {
    if (selected.size === 0) return;
    const items = rows
      .filter((r) => selected.has(r.id))
      .map((r) => ({ productType: r.type, productId: r.id }));
    mutate(
      { items },
      {
        onSuccess: (res) => {
          showSuccessNoti(
            `${res?.data?.assigned ?? items.length} product(s) added to ${promotion.name}`,
          );
          onClose();
        },
        onError: (e) => showErrorNoti(e.message),
      },
    );
  };

  return {
    type,
    setType: (v: string) => setType(v as TTypeFilter),
    search,
    setSearch,
    hideAssigned,
    setHideAssigned,
    visibleRows,
    isLoading,
    selected,
    toggle,
    allVisibleSelected,
    toggleAllVisible,
    clearSelection: () => setSelected(new Set()),
    conflictCount,
    submit,
    isPending,
  };
};

export default useContainer;

import useApiQuery from "@/hooks/fetching/useApiQuery";
import useMutationQuery from "@/hooks/fetching/useMutationQuery";
import { useEditDrawer } from "@/providers/EditDrawerProvider";
import { showErrorNoti, showSuccessNoti } from "@/utils/notifications-helper";
import { useDisclosure } from "@mantine/hooks";
import type {
  PromotionDetail,
  RemovePromotionItemsRequest,
} from "@repo/shared";
import { useParams } from "next/navigation";
import { useState } from "react";
import { PROMOTION_KEYS } from "@/app/[locale]/(dashboard)/dashboard/promotion/promotions/utils/promotion";

const useContainer = () => {
  const { promotionId } = useParams<{ promotionId: string }>();
  const { open: openDrawer, opened: drawerOpened } = useEditDrawer();
  const [assignOpened, assign] = useDisclosure(false);
  const [removeOpened, removeDialog] = useDisclosure(false);
  const [selected, setSelected] = useState<Set<string>>(() => new Set());
  /** Item ids the remove dialog will delete (one row, or the selection). */
  const [pendingRemoval, setPendingRemoval] = useState<string[]>([]);

  const { data: promotion, isLoading } = useApiQuery<
    { data: PromotionDetail },
    PromotionDetail
  >({
    url: `dashboard/promotion/${promotionId}`,
    key: [PROMOTION_KEYS.detail, promotionId],
    select: (res) => res?.data,
    enabled: !!promotionId,
  });

  const { mutate: removeItems, isPending: isRemoving } = useMutationQuery<
    { data: { removed: number } },
    RemovePromotionItemsRequest
  >({
    url: `dashboard/promotion/${promotionId}/items`,
    method: "delete",
    invalidateKeys: [
      [PROMOTION_KEYS.detail, promotionId],
      PROMOTION_KEYS.list,
      PROMOTION_KEYS.products,
    ],
  });

  const items = promotion?.items ?? [];
  const allSelected =
    items.length > 0 && items.every((i) => selected.has(i.id));

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const toggleAll = () =>
    setSelected(allSelected ? new Set() : new Set(items.map((i) => i.id)));

  const askRemove = (ids: string[]) => {
    setPendingRemoval(ids);
    removeDialog.open();
  };

  const confirmRemove = () => {
    removeItems(
      { itemIds: pendingRemoval },
      {
        onSuccess: (res) => {
          showSuccessNoti(`${res?.data?.removed ?? 0} product(s) removed`);
          setSelected((prev) => {
            const next = new Set(prev);
            pendingRemoval.forEach((id) => next.delete(id));
            return next;
          });
          removeDialog.close();
        },
        onError: (e) => showErrorNoti(e.message),
      },
    );
  };

  return {
    promotion,
    items,
    isLoading,
    openEdit: () => openDrawer(promotionId),
    drawerOpened,
    assignOpened,
    openAssign: assign.open,
    closeAssign: assign.close,
    selected,
    allSelected,
    toggle,
    toggleAll,
    askRemove,
    removeOpened,
    closeRemove: removeDialog.close,
    pendingRemovalCount: pendingRemoval.length,
    confirmRemove,
    isRemoving,
  };
};

export default useContainer;

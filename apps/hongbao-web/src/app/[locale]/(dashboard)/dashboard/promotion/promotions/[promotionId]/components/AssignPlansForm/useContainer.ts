import useApiQuery from "@/hooks/fetching/useApiQuery";
import useMutationQuery from "@/hooks/fetching/useMutationQuery";
import { apiErrorMessage } from "@/utils/apiErrorMessage";
import { showErrorNoti, showSuccessNoti } from "@/utils/notifications-helper";
import {
  promotionPrice,
  type AssignPromotionItemsRequest,
  type PromotablePlan,
  type PromotionDetail,
} from "@repo/shared";
import { useMemo, useState } from "react";
import { PROMOTION_KEYS } from "@/app/[locale]/(dashboard)/dashboard/promotion/promotions/utils/promotion";

// Module-level so react-query doesn't see a new function every render.
const selectPlans = (res: { data: PromotablePlan[] }) => res?.data ?? [];

const useContainer = ({
  promotion,
  onClose,
}: {
  promotion: PromotionDetail;
  onClose: () => void;
}) => {
  const [selected, setSelected] = useState<Set<string>>(() => new Set());

  const { data: plans, isLoading } = useApiQuery<
    { data: PromotablePlan[] },
    PromotablePlan[]
  >({
    url: "dashboard/promotion/plans",
    key: [PROMOTION_KEYS.plans],
    select: selectPlans,
  });

  // Plans already in this promotion are on its page, so they're left out here.
  const rows = useMemo(() => {
    const included = new Set(promotion.items.map((i) => i.planId));
    return (plans ?? [])
      .filter((p) => !included.has(p.id))
      .map((p) => ({ ...p, promoPrice: promotionPrice(p.price, promotion) }));
  }, [plans, promotion]);

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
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
      PROMOTION_KEYS.plans,
    ],
  });

  const submit = () => {
    if (selected.size === 0) return;
    mutate(
      { planIds: [...selected] },
      {
        onSuccess: (res) => {
          showSuccessNoti(
            `${res?.data?.assigned ?? selected.size} plan(s) added to ${promotion.name}`,
          );
          onClose();
        },
        // e.g. "Already on another promotion for an overlapping period..."
        onError: (e) => showErrorNoti(apiErrorMessage(e)),
      },
    );
  };

  return { rows, isLoading, selected, toggle, submit, isPending };
};

export default useContainer;

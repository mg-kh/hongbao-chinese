import { PromotionStatus, PromotionType } from "@repo/shared";
import dayjs from "dayjs";

/** Query keys every promotion mutation refreshes. */
export const PROMOTION_KEYS = {
  list: "promotions",
  detail: "promotion",
  plans: "promotable-plans",
} as const;

export const money = (value: number) =>
  `${Math.round(value).toLocaleString("en-US")} MMK`;

export const PROMOTION_TYPE_LABEL: Record<PromotionType, string> = {
  [PromotionType.PERCENTAGE]: "Percent off",
  [PromotionType.AMOUNT_OFF]: "Amount off",
};

export const STATUS_META: Record<
  PromotionStatus,
  { label: string; color: string }
> = {
  [PromotionStatus.LIVE]: { label: "Live", color: "green" },
  [PromotionStatus.SCHEDULED]: { label: "Scheduled", color: "blue" },
  [PromotionStatus.ENDED]: { label: "Ended", color: "gray" },
  [PromotionStatus.INACTIVE]: { label: "Inactive", color: "orange" },
};

/** "30% off" or "2,000 MMK off". */
export const discountLabel = (p: {
  discountType: PromotionType;
  discountValue: number;
}) =>
  p.discountType === PromotionType.PERCENTAGE
    ? `${p.discountValue}% off`
    : `${money(p.discountValue)} off`;

const fmt = (iso: string) => dayjs(iso).format("DD MMM YYYY, HH:mm");

/** "Always", "From …", "Until …" or "… → …". */
export const windowLabel = (p: {
  startsAt: string | null;
  endsAt: string | null;
}) => {
  if (p.startsAt && p.endsAt) return `${fmt(p.startsAt)} → ${fmt(p.endsAt)}`;
  if (p.startsAt) return `From ${fmt(p.startsAt)}`;
  if (p.endsAt) return `Until ${fmt(p.endsAt)}`;
  return "No end date";
};

/** Percent saved, rounded; 0 when nothing is saved. */
export const percentSaved = (listPrice: number, promoPrice: number) =>
  listPrice > 0 ? Math.round(((listPrice - promoPrice) / listPrice) * 100) : 0;

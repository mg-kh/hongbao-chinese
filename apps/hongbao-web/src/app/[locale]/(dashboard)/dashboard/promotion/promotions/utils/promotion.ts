import {
  ProductType,
  PromotionStatus,
  PromotionType,
  type PromotableProductType,
} from "@repo/shared";
import dayjs from "dayjs";

/** Query keys every promotion mutation refreshes. */
export const PROMOTION_KEYS = {
  list: "promotions",
  detail: "promotion",
  products: "promotable-products",
} as const;

export const money = (value: number) =>
  `${Math.round(value).toLocaleString("en-US")} MMK`;

export const PROMOTION_TYPE_LABEL: Record<PromotionType, string> = {
  [PromotionType.PERCENTAGE]: "Percent off",
  [PromotionType.AMOUNT_OFF]: "Amount off",
};

export const PRODUCT_TYPE_LABEL: Record<PromotableProductType, string> = {
  [ProductType.COURSE]: "Course",
  [ProductType.MOCK_TEST]: "Mock test",
  [ProductType.FLASHCARD]: "Flashcard",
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

/** "per 3 months", "per month" or "lifetime". */
export const periodLabel = (perTime: number | null) =>
  !perTime || perTime <= 0
    ? "lifetime"
    : perTime === 1
      ? "per month"
      : `per ${perTime} months`;

/** Percent saved, rounded; 0 when nothing is saved. */
export const percentSaved = (listPrice: number, promoPrice: number) =>
  listPrice > 0 ? Math.round(((listPrice - promoPrice) / listPrice) * 100) : 0;

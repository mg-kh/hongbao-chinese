export type TDiscountType = "PERCENTAGE" | "FIXED";

export type TPromoCodeRes = {
  id: string;
  code: string;
  description: string | null;
  discountType: TDiscountType;
  discountValue: number;
  usageLimit: number | null;
  perUserLimit: number | null;
  isActive: boolean;
  startsAt: string | null;
  expiresAt: string | null;
  createdAt?: string;
  courseIds?: string[];
  courses?: { id: string; title: string }[];
  mockTests?: { id: string; title: string }[];
  flashcards?: { id: string; name: string }[];
};

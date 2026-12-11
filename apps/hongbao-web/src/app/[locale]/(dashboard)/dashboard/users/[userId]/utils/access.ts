import { TUserEnrollment } from "@/app/[locale]/(dashboard)/dashboard/users/types/user.type";
import { ADMIN_GRANT_PREFIX, ProductType } from "@repo/shared";
import { differenceInCalendarDays } from "date-fns";

export type TGrantableType =
  | typeof ProductType.COURSE
  | typeof ProductType.MOCK_TEST
  | typeof ProductType.FLASHCARD;

export type TAccessState = "active" | "expired" | "pending";

/** One enrollment, flattened into what the access list needs to show. */
export type TAccess = {
  id: string;
  type: TGrantableType | null;
  productId: string | null;
  title: string;
  state: TAccessState;
  isLifetime: boolean;
  /** Whole days of access left, for active timed access. */
  daysLeft: number | null;
  /** Share of the current period still left (0-1), for active timed access. */
  remaining: number | null;
  isAdminGrant: boolean;
  enrollment: TUserEnrollment;
};

export const ACCESS_TYPE_LABEL: Record<TGrantableType, string> = {
  [ProductType.COURSE]: "Course",
  [ProductType.MOCK_TEST]: "Mock test",
  [ProductType.FLASHCARD]: "Flashcard",
};

export const ACCESS_STATE_META: Record<
  TAccessState,
  { label: string; color: string }
> = {
  active: { label: "Active", color: "green" },
  pending: { label: "Pending", color: "hongbao-gold" },
  expired: { label: "Expired", color: "gray" },
};

const productOf = (e: TUserEnrollment) => {
  if (e.course)
    return { type: ProductType.COURSE, id: e.course.id, title: e.course.title };
  if (e.mockTest)
    return {
      type: ProductType.MOCK_TEST,
      id: e.mockTest.id,
      title: e.mockTest.title,
    };
  if (e.flashcard)
    return {
      type: ProductType.FLASHCARD,
      id: e.flashcard.id,
      title: e.flashcard.name,
    };
  return { type: null, id: null, title: "Deleted product" };
};

/** Same rule as the API: access needs APPROVED and an unexpired expiry. */
export const toAccess = (e: TUserEnrollment, now = new Date()): TAccess => {
  const product = productOf(e);
  const expiry = e.expiredAt ? new Date(e.expiredAt) : null;
  const isLifetime = e.status === "APPROVED" && !expiry;

  let state: TAccessState = "expired";
  if (e.status === "PENDING") state = "pending";
  else if (e.status === "APPROVED" && (!expiry || expiry > now))
    state = "active";

  let daysLeft: number | null = null;
  let remaining: number | null = null;
  if (state === "active" && expiry) {
    daysLeft = Math.max(differenceInCalendarDays(expiry, now), 0);
    const start = e.startedAt ? new Date(e.startedAt).getTime() : null;
    if (start !== null && expiry.getTime() > start) {
      remaining =
        (expiry.getTime() - now.getTime()) / (expiry.getTime() - start);
      remaining = Math.min(Math.max(remaining, 0), 1);
    }
  }

  return {
    id: e.id,
    type: product.type,
    productId: product.id,
    title: product.title,
    state,
    isLifetime,
    daysLeft,
    remaining,
    isAdminGrant: e.orderNo.startsWith(ADMIN_GRANT_PREFIX),
    enrollment: e,
  };
};

/** Active first (soonest to lapse first, lifetime last), then pending, then expired. */
const STATE_ORDER: Record<TAccessState, number> = {
  active: 0,
  pending: 1,
  expired: 2,
};
export const sortAccess = (a: TAccess, b: TAccess) =>
  STATE_ORDER[a.state] - STATE_ORDER[b.state] ||
  (a.daysLeft ?? Infinity) - (b.daysLeft ?? Infinity);

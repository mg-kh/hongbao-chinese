import {
  TAccess,
  TGrantableType,
} from "@/app/[locale]/(dashboard)/dashboard/users/[userId]/utils/access";
import useApiQuery from "@/hooks/fetching/useApiQuery";
import useMutationQuery from "@/hooks/fetching/useMutationQuery";
import { showErrorNoti, showSuccessNoti } from "@/utils/notifications-helper";
import { durationLabel } from "@/utils/purchaseOrder";
import {
  AssignUserEnrollmentRequest,
  GrantableProduct,
  MAX_ADMIN_GRANT_MONTHS,
  ProductType,
} from "@repo/shared";
import { addDays } from "date-fns";
import { useMemo, useState } from "react";

export type TAssignPreset = { type: TGrantableType; productId: string };

export type TProductOption = {
  value: string;
  label: string;
  published: boolean;
  perTime: number | null;
  /** The user's current access to it, if any. */
  access: TAccess | null;
};

const DAYS_PER_MONTH = 30;

// Module-level so react-query doesn't re-run it on every render.
const selectData = (res: { data: GrantableProduct[] }) => res?.data;

/** Product period in days from its `perTime` months; null = lifetime. */
const periodDays = (perTime?: number | null) =>
  perTime && perTime > 0 ? perTime * DAYS_PER_MONTH : null;

const useContainer = ({
  userId,
  preset,
  accesses,
  onClose,
}: {
  userId: string;
  preset: TAssignPreset | null;
  accesses: TAccess[];
  onClose: () => void;
}) => {
  // The form mounts on each open, so these start fresh from `preset`.
  const [type, setType] = useState<TGrantableType>(
    preset?.type ?? ProductType.COURSE,
  );
  const [productId, setProductId] = useState<string | null>(
    preset?.productId ?? null,
  );
  // null until the admin picks: the picker then follows the course's own period.
  const [pickedMonths, setPickedMonths] = useState<number | null>(null);

  // Only id / title / published / period, fetched per type and cached.
  const { data: products, isLoading: isLoadingProducts } = useApiQuery<
    { data: GrantableProduct[] },
    GrantableProduct[]
  >({
    url: "dashboard/users/grantable-products",
    key: ["grantable-products", type],
    params: { type },
    select: selectData,
    staleTime: 5 * 60_000,
  });

  const accessByProduct = useMemo(
    () =>
      new Map(
        accesses
          .filter((a) => a.productId)
          .map((a) => [a.productId as string, a]),
      ),
    [accesses],
  );

  const options: TProductOption[] = useMemo(
    () =>
      (products ?? []).map((p) => ({
        value: p.id,
        label: p.title,
        published: p.published,
        perTime: p.perTime,
        access: accessByProduct.get(p.id) ?? null,
      })),
    [products, accessByProduct],
  );

  const selected = options.find((o) => o.value === productId) ?? null;

  /** A course's own period in months, the starting value for its picker. */
  const defaultCourseMonths =
    type === ProductType.COURSE && selected?.perTime && selected.perTime > 0
      ? Math.min(selected.perTime, MAX_ADMIN_GRANT_MONTHS)
      : null;
  const months = pickedMonths ?? defaultCourseMonths ?? 1;

  // Course and mock test: months picked here. Flashcard: lifetime.
  const hasMonths = type !== ProductType.FLASHCARD;
  const grantDays = hasMonths ? months * DAYS_PER_MONTH : null;

  /** What the user will have after this grant (mirrors the API rules). */
  const preview = (() => {
    if (!selected) return null;
    const current = selected.access;
    const isActive = current?.state === "active";
    if (isActive && current.isLifetime) {
      return { kind: "noop" as const };
    }
    if (grantDays === null) {
      return { kind: "lifetime" as const, extends: isActive };
    }
    const now = new Date();
    const from =
      isActive && current.enrollment.expiredAt
        ? new Date(current.enrollment.expiredAt)
        : now;
    return {
      kind: "timed" as const,
      extends: isActive,
      start: isActive ? null : now,
      currentEnd: isActive ? from : null,
      end: addDays(from, grantDays),
    };
  })();

  const { mutate, isPending } = useMutationQuery<
    unknown,
    AssignUserEnrollmentRequest
  >({
    url: `dashboard/users/${userId}/enrollments`,
    invalidateKeys: [["user-detail", userId], "enrollments"],
  });

  const handleTypeChange = (value: string) => {
    setType(value as TGrantableType);
    setProductId(null);
    setPickedMonths(null);
  };

  // A new course starts its picker at that course's own period.
  const handleProductChange = (value: string | null) => {
    setProductId(value);
    setPickedMonths(null);
  };

  const monthsValid =
    Number.isInteger(months) && months >= 1 && months <= MAX_ADMIN_GRANT_MONTHS;

  const canSubmit =
    !!selected && preview?.kind !== "noop" && (!hasMonths || monthsValid);

  const submit = () => {
    if (!selected || !canSubmit) return;
    mutate(
      {
        productType: type,
        productId: selected.value,
        // Flashcards are lifetime on the API.
        ...(hasMonths && { months }),
      },
      {
        onSuccess: () => {
          showSuccessNoti(`Access to ${selected.label} granted`);
          onClose();
        },
        onError: (e) => showErrorNoti(e.message),
      },
    );
  };

  return {
    type,
    handleTypeChange,
    productId,
    handleProductChange,
    options,
    isLoadingProducts,
    selected,
    months,
    setMonths: setPickedMonths,
    hasMonths,
    courseDefaultLabel: durationLabel(periodDays(defaultCourseMonths)),
    preview,
    canSubmit,
    submit,
    isPending,
  };
};

export default useContainer;

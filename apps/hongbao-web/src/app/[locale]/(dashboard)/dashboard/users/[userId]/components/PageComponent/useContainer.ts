import { TAssignPreset } from "@/app/[locale]/(dashboard)/dashboard/users/[userId]/components/AssignAccessModal/useContainer";
import {
  sortAccess,
  TAccess,
  toAccess,
} from "@/app/[locale]/(dashboard)/dashboard/users/[userId]/utils/access";
import { TDashboardUserDetail } from "@/app/[locale]/(dashboard)/dashboard/users/types/user.type";
import useApiQuery from "@/hooks/fetching/useApiQuery";
import { currencyFormatter } from "@/utils/currencyFormatter";
import { format, formatDistanceToNow } from "date-fns";
import { useParams } from "next/navigation";
import { useCallback, useMemo, useState } from "react";

// Module-level so react-query doesn't re-run it on every render.
const selectData = (res: { data: TDashboardUserDetail }) => res?.data;

const useContainer = () => {
  const { userId } = useParams<{ userId: string }>();

  const {
    data: user,
    isLoading,
    isError,
  } = useApiQuery<{ data: TDashboardUserDetail }, TDashboardUserDetail>({
    url: `dashboard/users/${userId}`,
    key: ["user-detail", userId],
    enabled: !!userId,
    select: selectData,
  });

  const accesses = useMemo(() => {
    const now = new Date();
    return (user?.enrollments ?? [])
      .map((e) => toAccess(e, now))
      .sort(sortAccess);
  }, [user?.enrollments]);

  const stats = useMemo(() => {
    const purchases = user?.purchases ?? [];
    const approved = purchases.filter((p) => p.status === "APPROVED");
    const spent = approved.reduce((sum, p) => sum + p.totalAmount, 0);
    return {
      activeAccess: accesses.filter((a) => a.state === "active").length,
      totalSpent: spent
        ? currencyFormatter({
            value: spent,
            currencySample: approved[0]?.currency,
          })
        : "0",
      approvedOrders: approved.length,
      pendingOrders: purchases.filter((p) => p.status === "PENDING").length,
    };
  }, [user?.purchases, accesses]);

  // One modal for both "Assign access" (blank) and a row's "Extend" (pre-filled).
  // Handlers are stable so memoized rows don't re-render when it opens/closes.
  const [assign, setAssign] = useState<{
    opened: boolean;
    preset: TAssignPreset | null;
  }>({ opened: false, preset: null });
  const openAssign = useCallback(
    () => setAssign({ opened: true, preset: null }),
    [],
  );
  const openExtend = useCallback((access: TAccess) => {
    const { type, productId } = access;
    if (!type || !productId) return;
    setAssign({ opened: true, preset: { type, productId } });
  }, []);
  const closeAssign = useCallback(
    () => setAssign((s) => ({ ...s, opened: false })),
    [],
  );

  return {
    user,
    isLoading,
    isError,
    joinedAt: user ? format(user.createdAt, "dd MMM yyyy, hh:mm a") : "",
    joinedAgo: user
      ? formatDistanceToNow(new Date(user.createdAt), { addSuffix: true })
      : "",
    accesses,
    stats,
    assign,
    openAssign,
    openExtend,
    closeAssign,
  };
};

export default useContainer;

import { TDashboardUserDetail } from "@/app/[locale]/(dashboard)/dashboard/users/types/user.type";
import useApiQuery from "@/hooks/fetching/useApiQuery";
import { currencyFormatter } from "@/utils/currencyFormatter";
import { useDisclosure } from "@mantine/hooks";
import { format, formatDistanceToNow } from "date-fns";
import { useParams } from "next/navigation";
import { useMemo } from "react";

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

  const stats = useMemo(() => {
    const purchases = user?.purchases ?? [];
    const approved = purchases.filter((p) => p.status === "APPROVED");
    const spent = approved.reduce((sum, p) => sum + p.totalAmount, 0);
    return {
      totalSpent: spent
        ? currencyFormatter({
            value: spent,
            currencySample: approved[0]?.currency,
          })
        : "0",
      approvedOrders: approved.length,
      pendingOrders: purchases.filter((p) => p.status === "PENDING").length,
    };
  }, [user?.purchases]);

  const [grantOpened, grant] = useDisclosure(false);

  return {
    user,
    isLoading,
    isError,
    joinedAt: user ? format(user.createdAt, "dd MMM yyyy, hh:mm a") : "",
    joinedAgo: user
      ? formatDistanceToNow(new Date(user.createdAt), { addSuffix: true })
      : "",
    stats,
    grantOpened,
    openGrant: grant.open,
    closeGrant: grant.close,
  };
};

export default useContainer;

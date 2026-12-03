import { TDashboardUserDetail } from "@/app/[locale]/(dashboard)/dashboard/users/types/user.type";
import useApiQuery from "@/hooks/fetching/useApiQuery";
import { format, formatDistanceToNow } from "date-fns";
import { useParams } from "next/navigation";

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
    select: (res) => res?.data,
  });

  return {
    user,
    isLoading,
    isError,
    joinedAt: user ? format(user.createdAt, "dd MMM yyyy, hh:mm a") : "",
    joinedAgo: user
      ? formatDistanceToNow(new Date(user.createdAt), { addSuffix: true })
      : "",
  };
};

export default useContainer;

import useApiQuery from "@/hooks/fetching/useApiQuery";
import { TDashboardOverviewRes } from "@/app/[locale]/(dashboard)/dashboard/types/dashboardOverview.type";

/**
 * Aggregates change slowly, so a minute-old copy is served instantly when the
 * admin navigates back here instead of refetching on every visit.
 */
const OVERVIEW_STALE_TIME = 60_000;

const selectOverview = (res: { data: TDashboardOverviewRes }) => res.data;

const useContainer = () => {
  const { data, isLoading, isFetching, isError, refetch, dataUpdatedAt } =
    useApiQuery<{ data: TDashboardOverviewRes }, TDashboardOverviewRes>({
      url: "dashboard/overview",
      key: ["dashboard-overview"],
      select: selectOverview,
      staleTime: OVERVIEW_STALE_TIME,
    });

  return {
    overview: data,
    isLoading,
    isFetching,
    isError,
    refetch,
    dataUpdatedAt,
  };
};

export default useContainer;

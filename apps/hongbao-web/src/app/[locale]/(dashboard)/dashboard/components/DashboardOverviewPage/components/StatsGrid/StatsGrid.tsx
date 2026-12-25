import {
  COURSE_LIST,
  PURCHASES_PENDING,
  REVENUE,
  USERS,
} from "@/constants/DashboardRoutes";
import { currencyFormatter } from "@/utils/currencyFormatter";
import { SimpleGrid } from "@mantine/core";
import {
  IconBooks,
  IconClockHour4,
  IconCoin,
  IconUsers,
} from "@tabler/icons-react";
import { memo } from "react";
import { TDashboardOverviewRes } from "@/app/[locale]/(dashboard)/dashboard/types/dashboardOverview.type";
import StatCard from "@/app/[locale]/(dashboard)/dashboard/components/StatCard/StatCard";

interface Props {
  overview?: TDashboardOverviewRes;
  isLoading?: boolean;
}

const StatsGrid: React.FC<Props> = ({ overview, isLoading }) => {
  const stats = overview?.stats;
  const period = `last ${overview?.periodDays ?? 30} days`;

  return (
    <SimpleGrid cols={{ base: 1, xs: 2, lg: 4 }} spacing="md">
      <StatCard
        label="Total Students"
        value={(stats?.totalStudents.value ?? 0).toLocaleString("en-US")}
        deltaPct={stats?.totalStudents.deltaPct ?? 0}
        caption={`Growth over the ${period}`}
        icon={IconUsers}
        color="hongbao-maroon"
        isLoading={isLoading}
        href={USERS}
      />
      <StatCard
        label="Published Courses"
        value={(stats?.activeCourses.value ?? 0).toLocaleString("en-US")}
        deltaPct={stats?.activeCourses.deltaPct ?? 0}
        caption={`Growth over the ${period}`}
        icon={IconBooks}
        color="hongbao-gold"
        isLoading={isLoading}
        href={COURSE_LIST}
      />
      <StatCard
        label={`Revenue (${period})`}
        value={currencyFormatter({
          // String so a zero-revenue period shows "0 MMK" rather than "-".
          value: String(stats?.revenue.value ?? 0),
          currencySample: overview?.currency,
        })}
        deltaPct={stats?.revenue.deltaPct ?? 0}
        caption="vs the previous period"
        icon={IconCoin}
        color="hongbao-red"
        isLoading={isLoading}
        href={REVENUE}
      />
      <StatCard
        label="Pending Purchases"
        value={(stats?.pendingPurchases.value ?? 0).toLocaleString("en-US")}
        deltaPct={0}
        caption={
          stats?.pendingPurchases.value
            ? "Awaiting your review"
            : "All caught up"
        }
        icon={IconClockHour4}
        color="yellow"
        isLoading={isLoading}
        href={PURCHASES_PENDING}
      />
    </SimpleGrid>
  );
};

export default memo(StatsGrid);

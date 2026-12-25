"use client";

import {
  FLASHCARD_LIST,
  MOCK_TEST_LIST,
  COURSE_LIST,
} from "@/constants/DashboardRoutes";
import { Alert, Button, Group, SimpleGrid, Stack, Text } from "@mantine/core";
import { IconAlertTriangle } from "@tabler/icons-react";
import CategoryBreakdownChart from "@/app/[locale]/(dashboard)/dashboard/components/DashboardOverviewPage/components/CategoryBreakdownChart/CategoryBreakdownChart";
import OverviewHeader from "@/app/[locale]/(dashboard)/dashboard/components/DashboardOverviewPage/components/OverviewHeader/OverviewHeader";
import PendingApprovalBanner from "@/app/[locale]/(dashboard)/dashboard/components/DashboardOverviewPage/components/PendingApprovalBanner/PendingApprovalBanner";
import StatsGrid from "@/app/[locale]/(dashboard)/dashboard/components/DashboardOverviewPage/components/StatsGrid/StatsGrid";
import TopCoursesList from "@/app/[locale]/(dashboard)/dashboard/components/DashboardOverviewPage/components/TopCoursesList/TopCoursesList";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/components/DashboardOverviewPage/useContainer";

const DashboardOverviewPage = () => {
  const { overview, isLoading, isFetching, isError, refetch, dataUpdatedAt } =
    useContainer();

  // A failed refetch keeps showing the last good data; only a failed first
  // load leaves the page empty, so that is the only case shown as skeletons.
  const loading = isLoading || (!overview && !isError);

  return (
    <Stack p={10} pb={40} gap="lg">
      <OverviewHeader
        updatedAt={dataUpdatedAt}
        isFetching={isFetching}
        onRefresh={refetch}
      />

      {isError && (
        <Alert
          color="red"
          radius="lg"
          variant="light"
          icon={<IconAlertTriangle size={18} />}
        >
          <Group justify="space-between" wrap="wrap" gap="xs">
            <Text size="sm">
              {overview
                ? "Couldn't refresh the dashboard. Showing the last loaded data."
                : "Couldn't load the dashboard."}
            </Text>
            <Button
              size="xs"
              color="red"
              variant="light"
              onClick={() => refetch()}
              loading={isFetching}
            >
              Try again
            </Button>
          </Group>
        </Alert>
      )}

      <PendingApprovalBanner
        pendingCount={overview?.stats.pendingPurchases.value ?? 0}
      />

      <StatsGrid overview={overview} isLoading={loading} />

      <TopCoursesList data={overview?.topCourses} isLoading={loading} />

      <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
        <CategoryBreakdownChart
          title="Courses by Category"
          unitLabel="published courses"
          data={overview?.courseCategoryBreakdown}
          isLoading={loading}
          href={COURSE_LIST}
        />
        <CategoryBreakdownChart
          title="Flashcards by Category"
          unitLabel="published flashcards"
          data={overview?.flashcardCategoryBreakdown}
          isLoading={loading}
          href={FLASHCARD_LIST}
        />
        <CategoryBreakdownChart
          title="Mock Tests by Category"
          unitLabel="published mock tests"
          data={overview?.mockTestCategoryBreakdown}
          isLoading={loading}
          href={MOCK_TEST_LIST}
        />
      </SimpleGrid>
    </Stack>
  );
};

export default DashboardOverviewPage;

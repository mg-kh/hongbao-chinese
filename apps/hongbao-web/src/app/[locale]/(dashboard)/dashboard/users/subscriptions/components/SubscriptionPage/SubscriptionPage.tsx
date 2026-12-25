import CopyableText from "@/components/CopyableText/CopyableText";
import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import CustomTable from "@/components/CustomTable/CustomTable";
import FilterBar from "@/components/FilterBar/FilterBar";
import TablePagination from "@/components/TablePagination/TablePagination";
import { DASHBOARD } from "@/constants/DashboardRoutes";
import { formatBlogDate } from "@/utils/formatBlogDate";
import { Avatar, Badge, Select, Text, TextInput } from "@mantine/core";
import { SubscriptionState } from "@repo/shared";
import { IconSearch } from "@tabler/icons-react";
import {
  isAdminGrant,
  isSubscriptionActive,
} from "@/app/[locale]/(dashboard)/dashboard/users/[userId]/utils/subscription";
import { TDashboardSubscription } from "@/app/[locale]/(dashboard)/dashboard/users/subscriptions/types/subscription.type";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/users/subscriptions/components/SubscriptionPage/useContainer";

const STATUS_OPTIONS = [
  { value: SubscriptionState.ACTIVE, label: "Active" },
  { value: SubscriptionState.EXPIRED, label: "Expired" },
];

const SubscriptionPage = () => {
  const {
    subscriptions,
    total,
    isLoading,
    isFetching,
    openUser,
    hasFilters,
    searchInputProps,
    clearFilters,
    status,
    handleStatusChange,
    page,
    setPage,
    limit,
    handleLimitChange,
    totalPages,
  } = useContainer();

  return (
    <div className="flex flex-col gap-4 p-2.5">
      <CustomBreadCrumb
        title="Subscriptions"
        links={[
          { label: "Dashboard", href: DASHBOARD, isActive: true },
          { label: "Subscriptions", href: "", isActive: false },
        ]}
      />

      <CustomTable<TDashboardSubscription>
        isLoading={isLoading}
        onTableRowClick={(s) => openUser(s.user.id)}
        rows={subscriptions}
        noOffset={(page - 1) * Number(limit)}
        footer={
          <TablePagination
            page={page}
            totalPages={totalPages}
            limit={limit}
            onPageChange={setPage}
            onLimitChange={handleLimitChange}
          />
        }
        emptyLabel={
          hasFilters
            ? "No subscriptions match these filters"
            : "No subscriptions yet"
        }
        header={
          <FilterBar
            total={total}
            noun={["subscription", "subscriptions"]}
            isLoading={isLoading}
            isFetching={isFetching}
            hasFilters={hasFilters}
            onClear={clearFilters}
          >
            <TextInput
              label="Search"
              placeholder="User ID, name or email, then Enter"
              leftSection={<IconSearch size={16} />}
              {...searchInputProps}
            />
            <Select
              label="Status"
              placeholder="All statuses"
              data={STATUS_OPTIONS}
              value={status}
              onChange={handleStatusChange}
              clearable
            />
          </FilterBar>
        }
        columns={[
          {
            id: "user",
            header: "User",
            columnClass: "min-w-[220px]!",
            element: (v) => (
              <div className="flex flex-nowrap items-center gap-3">
                <Avatar
                  src={v.user.imageUrl}
                  name={v.user.name}
                  radius="xl"
                  size="sm"
                />
                <div className="flex flex-col">
                  <Text size="sm" fw={500}>
                    {v.user.name}
                  </Text>
                  <Text size="xs" c="dimmed">
                    {v.user.email}
                  </Text>
                </div>
              </div>
            ),
          },
          {
            id: "plan",
            header: "Plan",
            element: (v) => (
              <>
                {v.plan?.name ??
                  (isAdminGrant(v.orderNo) ? "Granted by an admin" : "-")}
              </>
            ),
          },
          {
            id: "status",
            header: "Status",
            element: (v) =>
              isSubscriptionActive(v) ? (
                <Badge variant="light" color="green">
                  Active
                </Badge>
              ) : (
                <Badge variant="light" color="gray">
                  Expired
                </Badge>
              ),
          },
          {
            id: "orderNo",
            header: "Order No",
            element: (v) => <CopyableText value={v.orderNo} />,
          },
          {
            id: "startedAt",
            header: "Started",
            element: (v) => <>{formatBlogDate(v.startedAt)}</>,
          },
          {
            id: "expiredAt",
            header: "Expires",
            element: (v) => <>{formatBlogDate(v.expiredAt)}</>,
          },
        ]}
      />
    </div>
  );
};

export default SubscriptionPage;

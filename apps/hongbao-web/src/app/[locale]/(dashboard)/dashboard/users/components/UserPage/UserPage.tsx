import {
  ROLE_COLOR,
  ROLE_OPTIONS,
} from "@/app/[locale]/(dashboard)/dashboard/users/constants/user.constants";
import { TDashboardUserRes } from "@/app/[locale]/(dashboard)/dashboard/users/types/user.type";
import { isSubscriptionActive } from "@/app/[locale]/(dashboard)/dashboard/users/[userId]/utils/subscription";
import CopyableText from "@/components/CopyableText/CopyableText";
import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import CustomTable from "@/components/CustomTable/CustomTable";
import TablePagination from "@/components/TablePagination/TablePagination";
import DateRangeInput from "@/components/Inputs/DateRangeInput/DateRangeInput";
import { DASHBOARD } from "@/constants/DashboardRoutes";
import { formatBlogDate } from "@/utils/formatBlogDate";
import { Avatar, Badge, Select, Text, TextInput } from "@mantine/core";
import { IconSearch } from "@tabler/icons-react";
import FilterBar from "@/components/FilterBar/FilterBar";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/users/components/UserPage/useContainer";

const UserPage = () => {
  const {
    users,
    total,
    isLoading,
    isFetching,
    openDetail,
    hasFilters,
    clearFilters,
    searchInputProps,
    role,
    handleRoleChange,
    pickerRange,
    handleDateRangeChange,
    page,
    setPage,
    limit,
    handleLimitChange,
    totalPages,
  } = useContainer();

  return (
    <div className="flex flex-col gap-4 p-2.5">
      <div className="flex items-center justify-between gap-4">
        <CustomBreadCrumb
          title="Users"
          links={[
            { label: "Dashboard", href: DASHBOARD, isActive: true },
            { label: "Users", href: "", isActive: false },
          ]}
        />
      </div>

      <CustomTable<TDashboardUserRes>
        isLoading={isLoading}
        onTableRowClick={(u) => openDetail(u.id)}
        rows={users}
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
          hasFilters ? "No users match these filters" : "No users yet"
        }
        header={
          <FilterBar
            total={total}
            noun={["user", "users"]}
            isLoading={isLoading}
            isFetching={isFetching}
            hasFilters={hasFilters}
            onClear={clearFilters}
          >
            <TextInput
              label="Search"
              placeholder="ID, name or email, then Enter"
              leftSection={<IconSearch size={16} />}
              {...searchInputProps}
            />
            <Select
              label="Role"
              placeholder="All roles"
              data={ROLE_OPTIONS}
              value={role}
              onChange={handleRoleChange}
              clearable
            />
            <DateRangeInput
              label="Join date"
              w="100%"
              value={pickerRange}
              onChange={handleDateRangeChange}
            />
          </FilterBar>
        }
        columns={[
          {
            id: "id",
            header: "ID",
            element: (v) => (
              <CopyableText value={v.id} label={`${v.id.slice(0, 8)}…`} />
            ),
          },
          {
            id: "name",
            header: "User",
            columnClass: "min-w-[220px]!",
            element: (v) => (
              <div className="flex flex-nowrap items-center gap-3">
                <Avatar src={v.imageUrl} name={v.name} radius="xl" size="sm" />
                <div className="flex flex-col">
                  <Text size="sm" fw={500}>
                    {v.name}
                  </Text>
                  <Text size="xs" c="dimmed">
                    {v.email}
                  </Text>
                </div>
              </div>
            ),
          },
          {
            id: "role",
            header: "Role",
            element: (v) => (
              <Badge color={ROLE_COLOR[v.role]} variant="light">
                {v.role}
              </Badge>
            ),
          },
          {
            id: "subscription",
            header: "Subscription",
            element: (v) =>
              !v.subscription ? (
                "-"
              ) : isSubscriptionActive(v.subscription) ? (
                <Badge color="green" variant="light">
                  Until {formatBlogDate(v.subscription.expiredAt)}
                </Badge>
              ) : (
                <Badge color="gray" variant="light">
                  Expired
                </Badge>
              ),
          },
          {
            id: "purchases",
            header: "Purchases",
            element: (v) => <>{v._count.purchases}</>,
          },
          {
            id: "createdAt",
            header: "Joined",
            element: (v) => <>{formatBlogDate(v.createdAt)}</>,
          },
        ]}
      />
    </div>
  );
};

export default UserPage;

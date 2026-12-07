import {
  ROLE_COLOR,
  ROLE_OPTIONS,
} from "@/app/[locale]/(dashboard)/dashboard/users/constants/user.constants";
import { TDashboardUserRes } from "@/app/[locale]/(dashboard)/dashboard/users/types/user.type";
import CopyableText from "@/components/CopyableText/CopyableText";
import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import CustomTable from "@/components/CustomTable/CustomTable";
import TablePagination from "@/components/TablePagination/TablePagination";
import DateRangeInput from "@/components/Inputs/DateRangeInput/DateRangeInput";
import { DASHBOARD } from "@/constants/DashboardRoutes";
import { formatBlogDate } from "@/utils/formatBlogDate";
import { Avatar, Badge, Select, Text, TextInput } from "@mantine/core";
import { IconSearch } from "@tabler/icons-react";
import useContainer from "./useContainer";

const UserPage = () => {
  const {
    users,
    total,
    isLoading,
    openDetail,
    hasFilters,
    search,
    handleSearchChange,
    role,
    handleRoleChange,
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
        <Text c="dimmed" size="sm">
          {total} {total === 1 ? "user" : "users"}
        </Text>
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
          <div className="flex flex-wrap items-center justify-end gap-2.5">
            <TextInput
              placeholder="Search ID, name or email"
              aria-label="Search users"
              leftSection={<IconSearch size={16} />}
              value={search}
              onChange={(e) => handleSearchChange(e.currentTarget.value)}
              className="w-full sm:w-[260px]"
            />
            <Select
              placeholder="All roles"
              aria-label="Role"
              data={ROLE_OPTIONS}
              value={role}
              onChange={handleRoleChange}
              clearable
              className="w-full sm:w-[180px]"
            />
            <DateRangeInput
              aria-label="Join date"
              onChange={handleDateRangeChange}
            />
          </div>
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
            id: "enrollments",
            header: "Enrollments",
            element: (v) => <>{v._count.enrollments}</>,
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

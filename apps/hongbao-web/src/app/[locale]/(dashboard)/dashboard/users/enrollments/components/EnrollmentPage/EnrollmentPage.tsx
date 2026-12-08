import CopyableText from "@/components/CopyableText/CopyableText";
import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import CustomTable from "@/components/CustomTable/CustomTable";
import TablePagination from "@/components/TablePagination/TablePagination";
import { DASHBOARD } from "@/constants/DashboardRoutes";
import { formatBlogDate } from "@/utils/formatBlogDate";
import { Avatar, Select, Text, TextInput } from "@mantine/core";
import { IconSearch } from "@tabler/icons-react";
import {
  ENROLLMENT_STATUS_OPTIONS,
  ENROLLMENT_TYPE_OPTIONS,
} from "@/app/[locale]/(dashboard)/dashboard/users/enrollments/constants/enrollment.constants";
import { TDashboardEnrollment } from "@/app/[locale]/(dashboard)/dashboard/users/enrollments/types/enrollment.type";
import FilterBar from "@/components/FilterBar/FilterBar";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/users/enrollments/components/EnrollmentPage/useContainer";

const EnrollmentPage = () => {
  const {
    enrollments,
    total,
    isLoading,
    isFetching,
    openUser,
    hasFilters,
    searchInputProps,
    clearFilters,
    status,
    handleStatusChange,
    type,
    handleTypeChange,
    productId,
    handleProductChange,
    productOptions,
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
          title="Enrollments"
          links={[
            { label: "Dashboard", href: DASHBOARD, isActive: true },
            { label: "Enrollments", href: "", isActive: false },
          ]}
        />
      </div>

      <CustomTable<TDashboardEnrollment>
        isLoading={isLoading}
        onTableRowClick={(e) => openUser(e.user.id)}
        rows={enrollments}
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
            ? "No enrollments match these filters"
            : "No enrollments yet"
        }
        header={
          <FilterBar
            total={total}
            noun={["enrollment", "enrollments"]}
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
              data={ENROLLMENT_STATUS_OPTIONS}
              value={status}
              onChange={handleStatusChange}
              clearable
            />
            <Select
              label="Product type"
              placeholder="All types"
              data={ENROLLMENT_TYPE_OPTIONS}
              value={type}
              onChange={handleTypeChange}
              clearable
            />
            <Select
              label="Product"
              placeholder={type ? "All products" : "Pick a type first"}
              data={productOptions}
              value={productId}
              onChange={handleProductChange}
              disabled={!type}
              searchable
              clearable
              nothingFoundMessage="No matching product"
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
                  <CopyableText value={v.user.id} />
                </div>
              </div>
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
            element: (v) => (
              <>{v.startedAt ? formatBlogDate(v.startedAt) : "-"}</>
            ),
          },
          {
            id: "expiredAt",
            header: "Expires",
            element: (v) => (
              <>{v.expiredAt ? formatBlogDate(v.expiredAt) : "Lifetime"}</>
            ),
          },
        ]}
      />
    </div>
  );
};

export default EnrollmentPage;

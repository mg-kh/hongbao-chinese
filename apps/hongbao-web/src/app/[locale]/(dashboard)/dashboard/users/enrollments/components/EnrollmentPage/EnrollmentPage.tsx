import CopyableText from "@/components/CopyableText/CopyableText";
import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import CustomTable from "@/components/CustomTable/CustomTable";
import { DASHBOARD } from "@/constants/DashboardRoutes";
import { PAGE_SIZE_OPTIONS } from "@/constants/pagination";
import { formatBlogDate } from "@/utils/formatBlogDate";
import { Avatar, Pagination, Select, Text, TextInput } from "@mantine/core";
import { IconSearch } from "@tabler/icons-react";
import {
  ENROLLMENT_STATUS_OPTIONS,
  ENROLLMENT_TYPE_OPTIONS,
} from "@/app/[locale]/(dashboard)/dashboard/users/enrollments/constants/enrollment.constants";
import { TDashboardEnrollment } from "@/app/[locale]/(dashboard)/dashboard/users/enrollments/types/enrollment.type";
import useContainer from "./useContainer";

const EnrollmentPage = () => {
  const {
    enrollments,
    total,
    isLoading,
    openUser,
    hasFilters,
    search,
    handleSearchChange,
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
        <Text c="dimmed" size="sm">
          {total} {total === 1 ? "enrollment" : "enrollments"}
        </Text>
      </div>

      <CustomTable<TDashboardEnrollment>
        isLoading={isLoading}
        onTableRowClick={(e) => openUser(e.user.id)}
        rows={enrollments}
        noOffset={(page - 1) * Number(limit)}
        footer={
          <div className="flex items-center justify-end gap-2.5">
            <Select
              placeholder="Per page"
              aria-label="Rows per page"
              data={PAGE_SIZE_OPTIONS}
              w={120}
              value={limit}
              onChange={handleLimitChange}
              allowDeselect={false}
            />
            <Pagination
              size="lg"
              value={page}
              total={totalPages}
              onChange={setPage}
              siblings={1}
              boundaries={1}
            />
          </div>
        }
        emptyLabel={
          hasFilters
            ? "No enrollments match these filters"
            : "No enrollments yet"
        }
        header={
          <div className="flex flex-wrap items-center justify-end gap-2.5">
            <TextInput
              placeholder="Search user ID, name or email"
              aria-label="Search enrollments"
              leftSection={<IconSearch size={16} />}
              value={search}
              onChange={(e) => handleSearchChange(e.currentTarget.value)}
              className="w-full sm:w-[260px]"
            />
            <Select
              placeholder="All statuses"
              aria-label="Status"
              data={ENROLLMENT_STATUS_OPTIONS}
              value={status}
              onChange={handleStatusChange}
              clearable
              className="w-full sm:w-[150px]"
            />
            <Select
              placeholder="All types"
              aria-label="Product type"
              data={ENROLLMENT_TYPE_OPTIONS}
              value={type}
              onChange={handleTypeChange}
              clearable
              className="w-full sm:w-[150px]"
            />
            <Select
              placeholder={type ? "All products" : "Pick a type first"}
              aria-label="Product"
              data={productOptions}
              value={productId}
              onChange={handleProductChange}
              disabled={!type}
              searchable
              clearable
              className="w-full sm:w-[240px]"
            />
          </div>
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

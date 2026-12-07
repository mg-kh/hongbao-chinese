"use client";

import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import TablePagination from "@/components/TablePagination/TablePagination";
import PurchaseOrderList from "@/app/[locale]/(dashboard)/dashboard/users/purchases/components/PurchaseOrderList/PurchaseOrderList";
import PurchaseTabs from "@/app/[locale]/(dashboard)/dashboard/users/purchases/components/PurchaseTabs/PurchaseTabs";
import CustomSearchInput from "@/components/Inputs/CustomSearchInput/CustomSearchInput";
import DateRangeInput from "@/components/Inputs/DateRangeInput/DateRangeInput";
import { DASHBOARD } from "@/constants/DashboardRoutes";
import { Group, Stack } from "@mantine/core";
import { first, last } from "lodash";
import useContainer from "./useContainer";

const PageComponent = () => {
  const {
    rejectedList,
    isLoading,
    params,
    totalPages,
    handleSearch,
    handleSearchClear,
    handleDateChange,
    handleLimitChange,
    handlePageChange,
  } = useContainer();

  return (
    <Stack p={10}>
      <Group justify="space-between">
        <CustomBreadCrumb
          title="Purchases - Rejected"
          links={[
            { label: "Dashboard", href: DASHBOARD, isActive: true },
            { label: "Rejected", href: "", isActive: false },
          ]}
        />
      </Group>

      <PurchaseTabs />

      <PurchaseOrderList
        isLoading={isLoading}
        rows={rejectedList}
        noOffset={(Number(params.page) - 1) * Number(params.limit)}
        header={
          <div className="flex items-center justify-between gap-2.5">
            <div className="min-w-0 flex-1 sm:max-w-100">
              <CustomSearchInput
                placeholder="Search by username, user ID, order no, txn no or product ID"
                searchFn={handleSearch}
                clearFn={handleSearchClear}
              />
            </div>
            <div className="w-40 shrink-0 sm:w-62.5">
              <DateRangeInput
                onChange={(v) => {
                  handleDateChange(
                    (first(v) as string) || "",
                    (last(v) as string) || "",
                  );
                }}
              />
            </div>
          </div>
        }
        footer={
          <TablePagination
            page={params.page}
            totalPages={totalPages}
            limit={params.limit}
            onPageChange={handlePageChange}
            onLimitChange={handleLimitChange}
          />
        }
      />
    </Stack>
  );
};

export default PageComponent;

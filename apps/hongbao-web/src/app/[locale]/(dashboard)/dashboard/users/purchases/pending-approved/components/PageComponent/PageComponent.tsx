"use client";

import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import TablePagination from "@/components/TablePagination/TablePagination";
import PurchaseFilters from "@/app/[locale]/(dashboard)/dashboard/users/purchases/components/PurchaseFilters/PurchaseFilters";
import PurchaseOrderList from "@/app/[locale]/(dashboard)/dashboard/users/purchases/components/PurchaseOrderList/PurchaseOrderList";
import PurchaseTabs from "@/app/[locale]/(dashboard)/dashboard/users/purchases/components/PurchaseTabs/PurchaseTabs";
import { DASHBOARD } from "@/constants/DashboardRoutes";
import { Group, Stack } from "@mantine/core";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/users/purchases/pending-approved/components/PageComponent/useContainer";

const PageComponent = () => {
  const purchases = useContainer();
  const {
    orders,
    isLoading,
    page,
    setPage,
    limit,
    handleLimitChange,
    totalPages,
    hasFilters,
  } = purchases;

  return (
    <Stack p={10}>
      <Group justify="space-between">
        <CustomBreadCrumb
          title="Purchases - Pending List"
          links={[
            { label: "Dashboard", href: DASHBOARD, isActive: true },
            { label: "Pending List", href: "", isActive: false },
          ]}
        />
      </Group>

      <PurchaseTabs />

      <PurchaseOrderList
        isLoading={isLoading}
        rows={orders}
        noOffset={(page - 1) * Number(limit)}
        emptyLabel={
          hasFilters ? "No orders match these filters" : "No orders found"
        }
        header={<PurchaseFilters {...purchases} />}
        footer={
          <TablePagination
            page={page}
            totalPages={totalPages}
            limit={limit}
            onPageChange={setPage}
            onLimitChange={handleLimitChange}
          />
        }
      />
    </Stack>
  );
};

export default PageComponent;

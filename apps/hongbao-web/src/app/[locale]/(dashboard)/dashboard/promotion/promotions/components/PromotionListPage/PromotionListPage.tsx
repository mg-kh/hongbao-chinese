"use client";

import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import CustomTable from "@/components/CustomTable/CustomTable";
import DeleteDialog from "@/components/Modals/DeleteDialog/DeleteDialog";
import TablePagination from "@/components/TablePagination/TablePagination";
import { DASHBOARD } from "@/constants/DashboardRoutes";
import {
  ActionIcon,
  Button,
  SegmentedControl,
  Switch,
  Text,
  TextInput,
} from "@mantine/core";
import {
  IconPencil,
  IconPlus,
  IconSearch,
  IconTrash,
} from "@tabler/icons-react";
import { PromotionStatus, type PromotionListItem } from "@repo/shared";
import React from "react";
import PromotionFormDrawer from "@/app/[locale]/(dashboard)/dashboard/promotion/promotions/components/PromotionFormDrawer/PromotionFormDrawer";
import PromotionStatusBadge from "@/app/[locale]/(dashboard)/dashboard/promotion/promotions/components/PromotionStatusBadge/PromotionStatusBadge";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/promotion/promotions/components/PromotionListPage/useContainer";
import {
  discountLabel,
  STATUS_META,
  windowLabel,
} from "@/app/[locale]/(dashboard)/dashboard/promotion/promotions/utils/promotion";

const STATUS_OPTIONS = [
  { value: "ALL", label: "All" },
  ...Object.values(PromotionStatus).map((s) => ({
    value: s,
    label: STATUS_META[s].label,
  })),
];

const PromotionListPage: React.FC = () => {
  const {
    rows,
    totalPages,
    isLoading,
    page,
    setPage,
    limit,
    handleLimitChange,
    status,
    handleStatusChange,
    search,
    handleSearchChange,
    openCreate,
    openEdit,
    openDetail,
    opened,
    toggleActive,
    togglingId,
    pendingDelete,
    askDelete,
    cancelDelete,
    confirmDelete,
    isDeleting,
  } = useContainer();

  return (
    <>
      <div className="flex flex-col gap-4 p-2.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <CustomBreadCrumb
            title="Promotions"
            links={[
              { label: "Dashboard", href: DASHBOARD, isActive: true },
              { label: "Promotions", href: "", isActive: false },
            ]}
          />
          <Button leftSection={<IconPlus />} onClick={openCreate}>
            New Promotion
          </Button>
        </div>

        <CustomTable<PromotionListItem>
          isLoading={isLoading}
          rows={rows}
          noOffset={(page - 1) * Number(limit)}
          onTableRowClick={openDetail}
          emptyLabel={
            search || status !== "ALL"
              ? "No promotions match these filters"
              : "No promotions yet"
          }
          header={
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <SegmentedControl
                size="xs"
                data={STATUS_OPTIONS}
                value={status}
                onChange={handleStatusChange}
              />
              <TextInput
                className="w-full md:w-64"
                size="xs"
                placeholder="Search by name"
                leftSection={<IconSearch size={14} />}
                value={search}
                onChange={(e) => handleSearchChange(e.currentTarget.value)}
              />
            </div>
          }
          footer={
            <TablePagination
              page={page}
              totalPages={totalPages}
              limit={limit}
              onPageChange={setPage}
              onLimitChange={handleLimitChange}
            />
          }
          columns={[
            {
              id: "name",
              header: "Name",
              element: (v) => (
                <Text size="sm" fw={600} lineClamp={1}>
                  {v.name}
                </Text>
              ),
              columnClass: "min-w-[180px]",
            },
            {
              id: "discount",
              header: "Discount",
              element: (v) => <Text size="sm">{discountLabel(v)}</Text>,
            },
            {
              id: "status",
              header: "Status",
              element: (v) => <PromotionStatusBadge status={v.status} />,
            },
            {
              id: "window",
              header: "Schedule",
              element: (v) => (
                <Text size="xs" c="dimmed" className="whitespace-nowrap">
                  {windowLabel(v)}
                </Text>
              ),
            },
            {
              id: "items",
              header: "Products",
              element: (v) => <Text size="sm">{v.itemCount}</Text>,
            },
            {
              id: "active",
              header: "Active",
              element: (v) => (
                <div onClick={(e) => e.stopPropagation()}>
                  <Switch
                    size="sm"
                    checked={v.isActive}
                    disabled={togglingId === v.id}
                    onChange={(e) => toggleActive(v, e.currentTarget.checked)}
                    aria-label={`${v.isActive ? "Deactivate" : "Activate"} ${v.name}`}
                  />
                </div>
              ),
            },
            {
              id: "action",
              header: "Actions",
              headerClass: "text-right!",
              element: (v) => (
                <div className="flex justify-end gap-1">
                  <ActionIcon
                    variant="transparent"
                    aria-label={`Edit ${v.name}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      openEdit(v.id);
                    }}
                  >
                    <IconPencil />
                  </ActionIcon>
                  <ActionIcon
                    variant="transparent"
                    color="red"
                    aria-label={`Delete ${v.name}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      askDelete(v);
                    }}
                  >
                    <IconTrash />
                  </ActionIcon>
                </div>
              ),
            },
          ]}
        />
      </div>
      <DeleteDialog
        opened={!!pendingDelete}
        onClose={cancelDelete}
        title="Delete promotion"
        description={
          pendingDelete
            ? `Delete "${pendingDelete.name}"? Its ${pendingDelete.itemCount} product(s) go back to their list price. Past orders keep the discount they got. This cannot be undone.`
            : ""
        }
        isLoading={isDeleting}
        handleConfirm={confirmDelete}
      />
      {opened && <PromotionFormDrawer />}
    </>
  );
};

export default PromotionListPage;

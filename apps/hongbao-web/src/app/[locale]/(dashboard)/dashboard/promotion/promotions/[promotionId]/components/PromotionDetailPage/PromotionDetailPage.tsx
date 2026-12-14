"use client";

import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import CustomTable from "@/components/CustomTable/CustomTable";
import LoaderComponent from "@/components/LoaderComponent/LoaderComponent";
import DeleteDialog from "@/components/Modals/DeleteDialog/DeleteDialog";
import { DASHBOARD, PROMOTIONS } from "@/constants/DashboardRoutes";
import ProductTypeIcon from "@/app/[locale]/(dashboard)/dashboard/users/[userId]/components/ProductTypeIcon/ProductTypeIcon";
import { ActionIcon, Badge, Button, Checkbox, Text } from "@mantine/core";
import { IconPencil, IconPlus, IconTrash } from "@tabler/icons-react";
import type { PromotionItemRow } from "@repo/shared";
import React from "react";
import PromotionFormDrawer from "@/app/[locale]/(dashboard)/dashboard/promotion/promotions/components/PromotionFormDrawer/PromotionFormDrawer";
import AssignProductsModal from "@/app/[locale]/(dashboard)/dashboard/promotion/promotions/[promotionId]/components/AssignProductsModal/AssignProductsModal";
import PromotionSummary from "@/app/[locale]/(dashboard)/dashboard/promotion/promotions/[promotionId]/components/PromotionSummary/PromotionSummary";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/promotion/promotions/[promotionId]/components/PromotionDetailPage/useContainer";
import {
  money,
  percentSaved,
  periodLabel,
  PRODUCT_TYPE_LABEL,
} from "@/app/[locale]/(dashboard)/dashboard/promotion/promotions/utils/promotion";

const PromotionDetailPage: React.FC = () => {
  const {
    promotion,
    items,
    isLoading,
    openEdit,
    drawerOpened,
    assignOpened,
    openAssign,
    closeAssign,
    selected,
    allSelected,
    toggle,
    toggleAll,
    askRemove,
    removeOpened,
    closeRemove,
    pendingRemovalCount,
    confirmRemove,
    isRemoving,
  } = useContainer();

  return (
    <>
      <div className="flex flex-col gap-4 p-2.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <CustomBreadCrumb
            title={promotion?.name ?? "Promotion"}
            links={[
              { label: "Dashboard", href: DASHBOARD, isActive: true },
              { label: "Promotions", href: PROMOTIONS, isActive: true },
              { label: promotion?.name ?? "…", href: "", isActive: false },
            ]}
          />
          <div className="flex gap-2">
            <Button
              variant="default"
              leftSection={<IconPencil size={16} />}
              onClick={openEdit}
              disabled={!promotion}
            >
              Edit
            </Button>
            <Button
              leftSection={<IconPlus size={16} />}
              onClick={openAssign}
              disabled={!promotion}
            >
              Add products
            </Button>
          </div>
        </div>

        {isLoading || !promotion ? (
          <LoaderComponent />
        ) : (
          <>
            <PromotionSummary promotion={promotion} />

            <CustomTable<PromotionItemRow>
              rows={items}
              withNo={false}
              emptyLabel="No products yet. Use “Add products” to put courses, mock tests or flashcards on this promotion."
              header={
                <div className="flex min-h-8 flex-wrap items-center justify-between gap-2">
                  <Text size="sm" fw={600}>
                    Products on promotion
                  </Text>
                  {selected.size > 0 && (
                    <Button
                      size="xs"
                      color="red"
                      variant="light"
                      leftSection={<IconTrash size={14} />}
                      onClick={() => askRemove([...selected])}
                    >
                      Remove {selected.size} selected
                    </Button>
                  )}
                </div>
              }
              columns={[
                {
                  id: "select",
                  header: (
                    <Checkbox
                      size="xs"
                      aria-label="Select all"
                      checked={allSelected}
                      indeterminate={!allSelected && selected.size > 0}
                      onChange={toggleAll}
                    />
                  ),
                  headerClass: "w-10",
                  element: (v) => (
                    <Checkbox
                      size="xs"
                      aria-label={`Select ${v.title}`}
                      checked={selected.has(v.id)}
                      onChange={() => toggle(v.id)}
                    />
                  ),
                },
                {
                  id: "product",
                  header: "Product",
                  columnClass: "min-w-[220px]",
                  element: (v) => (
                    <div className="flex min-w-0 items-center gap-2">
                      <ProductTypeIcon type={v.productType} size="sm" />
                      <div className="min-w-0">
                        <Text size="sm" fw={500} lineClamp={1}>
                          {v.title}
                        </Text>
                        <div className="flex items-center gap-1">
                          <Text size="xs" c="dimmed">
                            {PRODUCT_TYPE_LABEL[v.productType]}
                          </Text>
                          {!v.published && (
                            <Badge size="xs" color="gray" variant="light">
                              Draft
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  ),
                },
                {
                  id: "list",
                  header: "List price",
                  element: (v) => (
                    <div className="whitespace-nowrap">
                      <Text size="sm">
                        {v.listPrice > 0 ? money(v.listPrice) : "Free"}
                      </Text>
                      <Text size="xs" c="dimmed">
                        {periodLabel(v.perTime)}
                      </Text>
                    </div>
                  ),
                },
                {
                  id: "promo",
                  header: "Promo price",
                  element: (v) => {
                    const saved = percentSaved(v.listPrice, v.promoPrice);
                    return (
                      <div className="whitespace-nowrap">
                        <Text size="sm" fw={600} c="hongbao-red">
                          {v.listPrice > 0 ? money(v.promoPrice) : "Free"}
                        </Text>
                        {saved > 0 && (
                          <Text size="xs" c="dimmed">
                            -{saved}%
                          </Text>
                        )}
                      </div>
                    );
                  },
                },
                {
                  id: "action",
                  header: "",
                  headerClass: "w-12",
                  element: (v) => (
                    <div className="flex justify-end">
                      <ActionIcon
                        variant="subtle"
                        color="red"
                        aria-label={`Remove ${v.title}`}
                        onClick={() => askRemove([v.id])}
                      >
                        <IconTrash size={16} />
                      </ActionIcon>
                    </div>
                  ),
                },
              ]}
            />

            <AssignProductsModal
              opened={assignOpened}
              onClose={closeAssign}
              promotion={promotion}
            />
          </>
        )}
      </div>

      <DeleteDialog
        opened={removeOpened}
        onClose={closeRemove}
        title="Remove from promotion"
        description={`Take ${pendingRemovalCount} product(s) off this promotion? They go back to their list price.`}
        isLoading={isRemoving}
        handleConfirm={confirmRemove}
      />
      {drawerOpened && <PromotionFormDrawer />}
    </>
  );
};

export default PromotionDetailPage;

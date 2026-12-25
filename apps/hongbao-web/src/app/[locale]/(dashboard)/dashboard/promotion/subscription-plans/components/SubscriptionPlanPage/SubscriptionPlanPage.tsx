import BooleanChip from "@/components/BooleanChip/BooleanChip";
import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import CustomTable from "@/components/CustomTable/CustomTable";
import { DASHBOARD } from "@/constants/DashboardRoutes";
import { pluralize } from "@/utils/pluralize";
import { ActionIcon, Button, Text } from "@mantine/core";
import type { DashboardSubscriptionPlan } from "@repo/shared";
import { IconPencil, IconPlus } from "@tabler/icons-react";
import { money } from "@/app/[locale]/(dashboard)/dashboard/promotion/promotions/utils/promotion";
import EditDrawer from "@/app/[locale]/(dashboard)/dashboard/promotion/subscription-plans/components/EditDrawer/EditDrawer";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/promotion/subscription-plans/components/SubscriptionPlanPage/useContainer";

const SubscriptionPlanPage = () => {
  const { open, opened, plans, isLoading } = useContainer();

  return (
    <>
      <div className="flex flex-col gap-4 p-2.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <CustomBreadCrumb
            title="Subscription Plans"
            links={[
              { label: "Dashboard", href: DASHBOARD, isActive: true },
              { label: "Subscription Plans", href: "", isActive: false },
            ]}
          />
          <Button leftSection={<IconPlus />} onClick={() => open()}>
            New Plan
          </Button>
        </div>

        <CustomTable<DashboardSubscriptionPlan>
          isLoading={isLoading}
          onTableRowClick={(d) => open(d.id)}
          rows={plans}
          emptyLabel="No plans yet. Students can't subscribe until you add one."
          columns={[
            {
              id: "name",
              header: "Name",
              columnClass: "min-w-[160px]",
              element: (v) => (
                <div>
                  <Text size="sm" fw={600} lineClamp={1}>
                    {v.name}
                  </Text>
                  {v.description && (
                    <Text size="xs" c="dimmed" lineClamp={1}>
                      {v.description}
                    </Text>
                  )}
                </div>
              ),
            },
            {
              id: "months",
              header: "Access",
              element: (v) => <>{pluralize(v.months, "month")}</>,
            },
            {
              id: "price",
              header: "Price",
              element: (v) => (
                <span className="whitespace-nowrap">{money(v.price)}</span>
              ),
            },
            {
              id: "orders",
              header: "Orders placed",
              element: (v) => <>{v.orderCount}</>,
            },
            {
              id: "sortOrder",
              header: "Order",
              element: (v) => <>{v.sortOrder}</>,
            },
            {
              id: "isActive",
              header: "On sale",
              element: (v) => <BooleanChip value={v.isActive} />,
            },
            {
              id: "isPopular",
              header: "Most popular",
              element: (v) => <BooleanChip value={v.isPopular} />,
            },
            {
              id: "action",
              header: "Actions",
              headerClass: "text-right!",
              element: (v) => (
                <div className="flex justify-end">
                  <ActionIcon
                    aria-label={`Edit ${v.name}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      open(v.id);
                    }}
                    variant="transparent"
                  >
                    <IconPencil />
                  </ActionIcon>
                </div>
              ),
            },
          ]}
        />
      </div>
      {opened && <EditDrawer />}
    </>
  );
};

export default SubscriptionPlanPage;

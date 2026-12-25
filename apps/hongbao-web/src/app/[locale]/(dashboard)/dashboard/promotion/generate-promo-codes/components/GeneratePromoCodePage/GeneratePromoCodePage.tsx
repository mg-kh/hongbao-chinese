"use client";

import BooleanChip from "@/components/BooleanChip/BooleanChip";
import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import CustomTable from "@/components/CustomTable/CustomTable";
import { DASHBOARD } from "@/constants/DashboardRoutes";
import { currencyFormatter } from "@/utils/currencyFormatter";
import {
  ActionIcon,
  Box,
  Button,
  Code,
  CopyButton,
  Group,
  Stack,
  Tooltip,
} from "@mantine/core";
import { IconCheck, IconCopy, IconPencil, IconPlus } from "@tabler/icons-react";
import { TPromoCodeRes } from "@/app/[locale]/(dashboard)/dashboard/promotion/generate-promo-codes/types/promo-code.type";
import EditDrawer from "@/app/[locale]/(dashboard)/dashboard/promotion/generate-promo-codes/components/EditDrawer/EditDrawer";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/promotion/generate-promo-codes/components/GeneratePromoCodePage/useContainer";

const GeneratePromoCodePage = () => {
  const { open, opened, promoCodes, isLoading } = useContainer();
  return (
    <>
      <Stack p={10}>
        <Group justify="space-between">
          <CustomBreadCrumb
            title="Promo Codes"
            links={[
              { label: "Dashboard", href: DASHBOARD, isActive: true },
              { label: "Generate Promo Codes", href: "", isActive: false },
            ]}
          />
          <Button
            leftSection={<IconPlus />}
            onClick={() => {
              open();
            }}
          >
            Create New PromoCode
          </Button>
        </Group>

        <Box>
          <CustomTable<TPromoCodeRes>
            isLoading={isLoading}
            onTableRowClick={(d) => {
              open(d.id);
            }}
            rows={promoCodes || []}
            columns={[
              {
                id: "promo_code_code",
                header: "Promo Code",
                element: (v) => {
                  return (
                    <Group
                      gap={4}
                      wrap="nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Code>{v?.code}</Code>
                      <CopyButton value={v?.code ?? ""}>
                        {({ copied, copy }) => (
                          <Tooltip label={copied ? "Copied" : "Copy"} withArrow>
                            <ActionIcon
                              variant="subtle"
                              color={copied ? "teal" : "gray"}
                              onClick={(e) => {
                                e.stopPropagation();
                                copy();
                              }}
                            >
                              {copied ? (
                                <IconCheck size={16} />
                              ) : (
                                <IconCopy size={16} />
                              )}
                            </ActionIcon>
                          </Tooltip>
                        )}
                      </CopyButton>
                    </Group>
                  );
                },
                columnClass: "min-w-[80px]! max-w-[120px]!",
              },
              {
                id: "usage_limit",
                header: "Usage Limit",
                element: (v) => {
                  return <>{v?.usageLimit}</>;
                },
              },
              {
                id: "discount_type",
                header: "Discount Type",
                element: (v) => {
                  return <>{v?.discountType ?? "-"}</>;
                },
              },
              {
                id: "discount_value",
                header: "Discount Value",
                element: (v) => {
                  return (
                    <>
                      {currencyFormatter({
                        value: v?.discountValue,
                        currencySample: "MMK",
                      })}
                    </>
                  );
                },
              },
              {
                id: "plans",
                header: "Plans",
                element: (v) => (
                  <>{v.plans.map((p) => p.name).join(", ") || "Every plan"}</>
                ),
              },
              {
                id: "is_active",
                header: "Is Active",
                element: (v) => {
                  return (
                    <>
                      <BooleanChip value={!!v?.isActive} />
                    </>
                  );
                },
              },
              {
                id: "action",
                header: "Actions",
                headerClass: "text-right!",
                element: (v) => {
                  return (
                    <Group justify="end">
                      <ActionIcon
                        onClick={(e) => {
                          e.stopPropagation();
                          open(v.id);
                        }}
                        variant="transparent"
                      >
                        <IconPencil />
                      </ActionIcon>
                    </Group>
                  );
                },
              },
            ]}
          />
        </Box>
      </Stack>
      {opened && <EditDrawer />}
    </>
  );
};

export default GeneratePromoCodePage;

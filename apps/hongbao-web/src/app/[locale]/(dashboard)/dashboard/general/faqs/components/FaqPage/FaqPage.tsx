import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import BooleanChip from "@/components/BooleanChip/BooleanChip";
import CustomTable from "@/components/CustomTable/CustomTable";
import { DASHBOARD } from "@/constants/DashboardRoutes";
import { ActionIcon, Box, Button, Group, Stack, Text } from "@mantine/core";
import { IconPencil, IconPlus } from "@tabler/icons-react";
import { TFaqRes } from "@/app/[locale]/(dashboard)/dashboard/general/types/general.type";
import EditDrawer from "@/app/[locale]/(dashboard)/dashboard/general/faqs/components/EditDrawer/EditDrawer";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/general/faqs/components/FaqPage/useContainer";

const FaqPage = () => {
  const { open, opened, faqs, isLoading } = useContainer();

  return (
    <>
      <Stack p={10}>
        <Group justify="space-between">
          <CustomBreadCrumb
            title="FAQs"
            links={[
              { label: "Dashboard", href: DASHBOARD, isActive: true },
              { label: "FAQs", href: "", isActive: false },
            ]}
          />
          <Button leftSection={<IconPlus />} onClick={() => open()}>
            Add FAQ
          </Button>
        </Group>

        <Box>
          <CustomTable<TFaqRes>
            isLoading={isLoading}
            onTableRowClick={(d) => open(d.id)}
            rows={faqs}
            columns={[
              {
                id: "questionEn",
                header: "Question (English)",
                element: (v) => (
                  <Text fw={500} lineClamp={2}>
                    {v.questionEn}
                  </Text>
                ),
                columnClass: "min-w-[180px]! max-w-[320px]!",
              },
              {
                id: "questionMm",
                header: "Question (Myanmar)",
                element: (v) => (
                  <Text lineClamp={2} c={v.questionMm ? undefined : "dimmed"}>
                    {v.questionMm || "Not translated"}
                  </Text>
                ),
                columnClass: "min-w-[180px]! max-w-[320px]!",
              },
              {
                id: "sortOrder",
                header: "Order",
                element: (v) => <>{v.sortOrder}</>,
              },
              {
                id: "status",
                header: "Status",
                element: (v) => (
                  <BooleanChip
                    value={v.isActive}
                    trueLabel="Active"
                    falseLabel="Inactive"
                  />
                ),
              },
              {
                id: "action",
                header: "Actions",
                headerClass: "text-right!",
                element: (v) => (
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
                ),
              },
            ]}
          />
        </Box>
      </Stack>
      {opened && <EditDrawer />}
    </>
  );
};

export default FaqPage;

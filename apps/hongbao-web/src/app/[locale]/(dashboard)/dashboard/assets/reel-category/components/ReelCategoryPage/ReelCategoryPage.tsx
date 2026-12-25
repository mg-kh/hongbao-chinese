import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import CustomTable from "@/components/CustomTable/CustomTable";
import { DASHBOARD } from "@/constants/DashboardRoutes";
import { ActionIcon, Box, Button, Group, Stack, Text } from "@mantine/core";
import { IconPencil, IconPlus } from "@tabler/icons-react";
import { TReelCategoryRes } from "@/app/[locale]/(dashboard)/dashboard/assets/reels/types/reel.type";
import EditDrawer from "@/app/[locale]/(dashboard)/dashboard/assets/reel-category/components/EditDrawer/EditDrawer";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/assets/reel-category/components/ReelCategoryPage/useContainer";

const ReelCategoryPage = () => {
  const { open, opened, reelCategories, isLoading } = useContainer();

  return (
    <>
      <Stack p={10}>
        <Group justify="space-between">
          <CustomBreadCrumb
            title="Reel Categories"
            links={[
              { label: "Dashboard", href: DASHBOARD, isActive: true },
              { label: "Reel Categories", href: "", isActive: false },
            ]}
          />
          <Button leftSection={<IconPlus />} onClick={() => open()}>
            Create New Reel Category
          </Button>
        </Group>

        <Box>
          <CustomTable<TReelCategoryRes>
            isLoading={isLoading}
            onTableRowClick={(d) => open(d.id)}
            rows={reelCategories}
            emptyLabel="No reel categories yet"
            columns={[
              {
                id: "name",
                header: "Name",
                element: (v) => <>{v.name}</>,
                columnClass: "min-w-[80px]! max-w-[200px]!",
              },
              {
                id: "description",
                header: "Description",
                element: (v) => (
                  <Text size="sm" lineClamp={2}>
                    {v.description || "-"}
                  </Text>
                ),
              },
              {
                id: "sortOrder",
                header: "Order",
                element: (v) => <>{v.sortOrder}</>,
              },
              {
                id: "reels",
                header: "Reels",
                element: (v) => <>{v._count?.reels ?? 0}</>,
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

export default ReelCategoryPage;

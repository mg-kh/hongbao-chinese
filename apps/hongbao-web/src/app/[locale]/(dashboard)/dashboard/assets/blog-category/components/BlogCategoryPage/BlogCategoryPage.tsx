import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import CustomTable from "@/components/CustomTable/CustomTable";
import { DASHBOARD } from "@/constants/DashboardRoutes";
import { ActionIcon, Box, Button, Group, Stack, Text } from "@mantine/core";
import { IconPencil, IconPlus } from "@tabler/icons-react";
import { TBlogCategoryRes } from "@/app/[locale]/(dashboard)/dashboard/assets/blog-category/types/blog-category.type";
import EditDrawer from "@/app/[locale]/(dashboard)/dashboard/assets/blog-category/components/EditDrawer/EditDrawer";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/assets/blog-category/components/BlogCategoryPage/useContainer";

const BlogCategoryPage = () => {
  const { open, opened, blogCategories, isLoading } = useContainer();

  return (
    <>
      <Stack p={10}>
        <Group justify="space-between">
          <CustomBreadCrumb
            title="Blog Categories"
            links={[
              { label: "Dashboard", href: DASHBOARD, isActive: true },
              { label: "Blog Categories", href: "", isActive: false },
            ]}
          />
          <Button leftSection={<IconPlus />} onClick={() => open()}>
            Create New Blog Category
          </Button>
        </Group>

        <Box>
          <CustomTable<TBlogCategoryRes>
            isLoading={isLoading}
            onTableRowClick={(d) => open(d.id)}
            rows={blogCategories}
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
                id: "subCategories",
                header: "Sub-categories",
                element: (v) => <>{v._count?.subCategories ?? 0}</>,
              },
              {
                id: "blogs",
                header: "Posts",
                element: (v) => <>{v._count?.blogs ?? 0}</>,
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

export default BlogCategoryPage;

import { categoryBadge } from "@/app/[locale]/blogs/blogs.data";
import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import CustomTable from "@/components/CustomTable/CustomTable";
import { DASHBOARD } from "@/constants/DashboardRoutes";
import {
  ActionIcon,
  Badge,
  Box,
  Button,
  Group,
  Loader,
  Select,
  Stack,
  Text,
} from "@mantine/core";
import { IconPencil, IconPlus } from "@tabler/icons-react";
import { TBlogSubCategoryRes } from "@/app/[locale]/(dashboard)/dashboard/assets/blog-sub-category/types/blog-sub-category.type";
import EditDrawer from "@/app/[locale]/(dashboard)/dashboard/assets/blog-sub-category/components/EditDrawer/EditDrawer";
import FilterBar from "@/components/FilterBar/FilterBar";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/assets/blog-sub-category/components/BlogSubCategoryPage/useContainer";

const BlogSubCategoryPage = () => {
  const {
    open,
    opened,
    rows,
    total,
    isLoading,
    categoryId,
    setCategoryId,
    clearFilters,
    blogCategoryDropdownData,
    isCategoriesLoading,
  } = useContainer();

  return (
    <>
      <Stack p={10}>
        <Group justify="space-between">
          <CustomBreadCrumb
            title="Blog Sub-categories"
            links={[
              { label: "Dashboard", href: DASHBOARD, isActive: true },
              { label: "Blog Sub-categories", href: "", isActive: false },
            ]}
          />
          <Button leftSection={<IconPlus />} onClick={() => open()}>
            Create New Blog Sub-category
          </Button>
        </Group>

        <Box>
          <CustomTable<TBlogSubCategoryRes>
            isLoading={isLoading}
            onTableRowClick={(d) => open(d.id)}
            rows={rows}
            emptyLabel={
              categoryId
                ? "No sub-categories in this category"
                : "No sub-categories yet"
            }
            header={
              <FilterBar
                total={total}
                noun={["sub-category", "sub-categories"]}
                isLoading={isLoading}
                hasFilters={!!categoryId}
                onClear={clearFilters}
              >
                <Select
                  label="Category"
                  placeholder="All categories"
                  data={blogCategoryDropdownData}
                  value={categoryId}
                  onChange={setCategoryId}
                  clearable
                  searchable
                  nothingFoundMessage="No matching category"
                  rightSection={
                    isCategoriesLoading ? <Loader size="xs" /> : undefined
                  }
                />
              </FilterBar>
            }
            columns={[
              {
                id: "name",
                header: "Name",
                element: (v) => <>{v.name}</>,
                columnClass: "min-w-[80px]! max-w-[200px]!",
              },
              {
                id: "category",
                header: "Category",
                element: (v) => (
                  <Badge color={categoryBadge(v.categoryId)} variant="light">
                    {v.category.name}
                  </Badge>
                ),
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

export default BlogSubCategoryPage;

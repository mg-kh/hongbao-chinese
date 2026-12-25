import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import BooleanChip from "@/components/BooleanChip/BooleanChip";
import CustomTable from "@/components/CustomTable/CustomTable";
import TablePagination from "@/components/TablePagination/TablePagination";
import { DASHBOARD } from "@/constants/DashboardRoutes";
import { formatBlogDate } from "@/utils/formatBlogDate";
import DateRangeInput from "@/components/Inputs/DateRangeInput/DateRangeInput";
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
import { categoryBadge } from "@/app/[locale]/blogs/blogs.data";
import { TDashboardBlogRes } from "@/app/[locale]/(dashboard)/dashboard/assets/blogs/types/blog.type";
import FilterBar from "@/components/FilterBar/FilterBar";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/assets/blogs/components/BlogListPage/useContainer";

const BlogListPage = () => {
  const {
    blogs,
    total,
    isLoading,
    isFetching,
    openEditor,
    hasFilters,
    clearFilters,
    categoryId,
    blogCategoryDropdownData,
    isCategoriesLoading,
    handleCategoryChange,
    subCategoryId,
    blogSubCategoryDropdownData,
    isSubCategoriesLoading,
    handleSubCategoryChange,
    dateRange,
    handleDateRangeChange,
    page,
    setPage,
    limit,
    handleLimitChange,
    totalPages,
  } = useContainer();

  return (
    <Stack p={10}>
      <Group justify="space-between">
        <CustomBreadCrumb
          title="Blogs"
          links={[
            { label: "Dashboard", href: DASHBOARD, isActive: true },
            { label: "Blogs", href: "", isActive: false },
          ]}
        />
        <Button leftSection={<IconPlus />} onClick={() => openEditor()}>
          Create New Blog
        </Button>
      </Group>

      <Box>
        <CustomTable<TDashboardBlogRes>
          isLoading={isLoading}
          onTableRowClick={(d) => openEditor(d.id)}
          rows={blogs}
          noOffset={(page - 1) * Number(limit)}
          footer={
            <TablePagination
              page={page}
              totalPages={totalPages}
              limit={limit}
              onPageChange={setPage}
              onLimitChange={handleLimitChange}
            />
          }
          emptyLabel={
            hasFilters ? "No blogs match these filters" : "No blogs yet"
          }
          header={
            <FilterBar
              total={total}
              noun={["blog", "blogs"]}
              isLoading={isLoading}
              isFetching={isFetching}
              hasFilters={hasFilters}
              onClear={clearFilters}
            >
              <Select
                label="Category"
                placeholder="All categories"
                data={blogCategoryDropdownData}
                value={categoryId}
                onChange={handleCategoryChange}
                clearable
                searchable
                nothingFoundMessage="No matching category"
                rightSection={
                  isCategoriesLoading ? <Loader size="xs" /> : undefined
                }
              />
              <Select
                label="Sub category"
                placeholder={
                  categoryId ? "All sub categories" : "Pick a category first"
                }
                data={blogSubCategoryDropdownData}
                value={subCategoryId}
                onChange={handleSubCategoryChange}
                disabled={!categoryId}
                clearable
                searchable
                nothingFoundMessage="No sub categories in this category"
                rightSection={
                  isSubCategoriesLoading ? <Loader size="xs" /> : undefined
                }
              />
              <DateRangeInput
                label="Created date"
                w="100%"
                value={dateRange}
                onChange={handleDateRangeChange}
              />
            </FilterBar>
          }
          columns={[
            {
              id: "title",
              header: "Title",
              element: (v) => <>{v.title}</>,
              columnClass: "min-w-[160px]! max-w-[320px]!",
            },
            {
              id: "category",
              header: "Category",
              element: (v) => (
                <Stack gap={2} align="flex-start">
                  <Badge color={categoryBadge(v.categoryId)} variant="light">
                    {v.category.name}
                  </Badge>
                  {v.subCategory && (
                    <Text size="xs" c="dimmed">
                      {v.subCategory.name}
                    </Text>
                  )}
                </Stack>
              ),
            },
            {
              id: "author",
              header: "Author",
              element: (v) => <>{v.author?.name ?? "-"}</>,
            },
            {
              id: "published",
              header: "Status",
              element: (v) => (
                <BooleanChip
                  value={!!v.published}
                  trueLabel="Published"
                  falseLabel="Draft"
                />
              ),
            },
            {
              id: "createdAt",
              header: "Created at",
              element: (v) => <>{formatBlogDate(v.createdAt)}</>,
            },
            {
              id: "publishedAt",
              header: "Published at",
              element: (v) => (
                <>{v.publishedAt ? formatBlogDate(v.publishedAt) : "-"}</>
              ),
            },
            {
              id: "updatedAt",
              header: "Updated at",
              element: (v) => <>{formatBlogDate(v.updatedAt)}</>,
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
                      openEditor(v.id);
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
  );
};

export default BlogListPage;

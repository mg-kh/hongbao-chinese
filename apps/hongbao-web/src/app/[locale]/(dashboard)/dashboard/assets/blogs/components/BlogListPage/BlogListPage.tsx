import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import CustomTable from "@/components/CustomTable/CustomTable";
import { DASHBOARD } from "@/constants/DashboardRoutes";
import { formatBlogDate } from "@/utils/formatBlogDate";
import DateRangeInput from "@/components/Inputs/DateRangeInput/DateRangeInput";
import {
  ActionIcon,
  Badge,
  Box,
  Button,
  Flex,
  Group,
  Loader,
  Pagination,
  Select,
  Stack,
  Text,
} from "@mantine/core";
import { PAGE_SIZE_OPTIONS } from "@/constants/pagination";
import { IconPencil, IconPlus } from "@tabler/icons-react";
import { categoryBadge } from "@/app/[locale]/blogs/blogs.data";
import { TDashboardBlogRes } from "../../types/blog.type";
import useContainer from "./useContainer";

const BlogListPage = () => {
  const {
    blogs,
    isLoading,
    openEditor,
    hasFilters,
    categoryId,
    blogCategoryDropdownData,
    isCategoriesLoading,
    handleCategoryChange,
    subCategoryId,
    blogSubCategoryDropdownData,
    isSubCategoriesLoading,
    handleSubCategoryChange,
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
            <Flex justify="end" align="center" gap={10}>
              <Select
                placeholder="Per page"
                aria-label="Rows per page"
                data={PAGE_SIZE_OPTIONS}
                w={120}
                value={limit}
                onChange={handleLimitChange}
                allowDeselect={false}
              />
              <Pagination
                size="lg"
                value={page}
                total={totalPages}
                onChange={setPage}
                siblings={1}
                boundaries={1}
              />
            </Flex>
          }
          emptyLabel={
            hasFilters ? "No blogs match these filters" : "No blogs yet"
          }
          header={
            <div className="flex flex-wrap items-center justify-end gap-2.5">
              <Select
                placeholder="All categories"
                data={blogCategoryDropdownData}
                value={categoryId}
                onChange={handleCategoryChange}
                clearable
                searchable
                w={{ base: "100%", sm: 220 }}
                rightSection={
                  isCategoriesLoading ? <Loader size="xs" /> : undefined
                }
              />
              <Select
                placeholder="All sub-categories"
                data={blogSubCategoryDropdownData}
                value={subCategoryId}
                onChange={handleSubCategoryChange}
                disabled={!categoryId}
                clearable
                searchable
                w={{ base: "100%", sm: 220 }}
                rightSection={
                  isSubCategoriesLoading ? <Loader size="xs" /> : undefined
                }
              />
              <DateRangeInput
                aria-label="Created date"
                onChange={handleDateRangeChange}
              />
            </div>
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
              element: (v) =>
                v.published ? (
                  <Badge color="green">Published</Badge>
                ) : (
                  <Badge color="gray">Draft</Badge>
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

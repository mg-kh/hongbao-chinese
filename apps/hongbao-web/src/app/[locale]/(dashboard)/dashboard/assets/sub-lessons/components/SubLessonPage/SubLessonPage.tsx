import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import TablePagination from "@/components/TablePagination/TablePagination";
import CustomTable from "@/components/CustomTable/CustomTable";
import DropDownInput from "@/components/Inputs/DropDownInput/DropDownInput";
import { DASHBOARD } from "@/constants/DashboardRoutes";
import { ActionIcon, Box, Button, Group, Stack, Text } from "@mantine/core";
import { IconPencil, IconPlus } from "@tabler/icons-react";
import { TSubLessonRes } from "@/app/[locale]/(dashboard)/dashboard/assets/sub-lessons/types/sub-lesson.type";
import EditDrawer from "@/app/[locale]/(dashboard)/dashboard/assets/sub-lessons/components/EditDrawer/EditDrawer";
import FilterBar from "@/components/FilterBar/FilterBar";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/assets/sub-lessons/components/SubLessonPage/useContainer";

const SubLessonPage = () => {
  const {
    open,
    opened,
    subLessonRes,
    isLoading,
    filterForm,
    courseDropdownData,
    courseDropdownDataLoading,
    lessonDropdownData,
    lessonDropdownDataLoading,
    params,
    setParams,
    totalPages,
    total,
    isFetching,
    courseId,
    hasFilters,
    clearFilters,
  } = useContainer();
  return (
    <>
      <Stack p={10}>
        <Group justify="space-between">
          <CustomBreadCrumb
            title="Sub Lessons"
            links={[
              { label: "Dashboard", href: DASHBOARD, isActive: true },
              { label: "Sub Lessons", href: "", isActive: false },
            ]}
          />
          <Button
            leftSection={<IconPlus />}
            onClick={() => {
              open();
            }}
          >
            Create New Sub Lesson
          </Button>
        </Group>

        <Box>
          <CustomTable<TSubLessonRes>
            isLoading={isLoading}
            noOffset={(Number(params.page) - 1) * Number(params.limit)}
            header={
              <FilterBar
                total={total}
                noun={["sub lesson", "sub lessons"]}
                isLoading={isLoading}
                isFetching={isFetching}
                hasFilters={hasFilters}
                onClear={clearFilters}
              >
                <DropDownInput
                  control={filterForm.control}
                  name="courseId"
                  label="Course"
                  data={courseDropdownData || []}
                  placeholder="All courses"
                  isLoading={courseDropdownDataLoading}
                  searchable
                  clearable
                  nothingFoundMessage="No matching course"
                />
                <DropDownInput
                  control={filterForm.control}
                  name="lessonId"
                  label="Lesson"
                  data={lessonDropdownData}
                  placeholder={courseId ? "All lessons" : "Pick a course first"}
                  disabled={!courseId}
                  isLoading={lessonDropdownDataLoading}
                  searchable
                  clearable
                  nothingFoundMessage={
                    lessonDropdownDataLoading
                      ? "Loading…"
                      : "No lessons in this course"
                  }
                />
              </FilterBar>
            }
            footer={
              <TablePagination
                page={params.page}
                totalPages={totalPages}
                limit={params.limit}
                onPageChange={(page) =>
                  setParams((prev) => ({ ...prev, page }))
                }
                onLimitChange={(limit) =>
                  setParams((prev) => ({ ...prev, limit, page: 1 }))
                }
              />
            }
            emptyLabel={
              hasFilters
                ? "No sub lessons match these filters"
                : "No sub lessons yet"
            }
            onTableRowClick={(d) => {
              open(d.id);
            }}
            rows={subLessonRes || []}
            columns={[
              {
                id: "title",
                header: "Title",
                element: (v) => {
                  return <>{v?.title}</>;
                },
                columnClass: "min-w-[80px]! max-w-[120px]!",
              },
              {
                id: "lesson",
                header: "Lesson",
                element: (v) => {
                  return <>{v?.lesson?.title}</>;
                },
                columnClass: "min-w-[80px]! max-w-[120px]!",
              },
              {
                id: "description",
                header: "Description",
                element: (v) => {
                  return (
                    <Text size="sm" lineClamp={2}>
                      {v?.description || "-"}
                    </Text>
                  );
                },
                columnClass: "min-w-[80px]! max-w-[120px]!",
              },
              {
                id: "action",
                header: "Actions",
                headerClass: "text-right!",
                element: (v) => {
                  return (
                    <Group justify="end">
                      <ActionIcon
                        onClick={() => {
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

export default SubLessonPage;

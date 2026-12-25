import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import TablePagination from "@/components/TablePagination/TablePagination";
import CustomTable from "@/components/CustomTable/CustomTable";
import DropDownInput from "@/components/Inputs/DropDownInput/DropDownInput";
import { DASHBOARD } from "@/constants/DashboardRoutes";
import { ActionIcon, Box, Button, Group, Stack, Text } from "@mantine/core";
import { FunnelIcon } from "@phosphor-icons/react";
import { IconPencil, IconPlus } from "@tabler/icons-react";
import { TLessonRes } from "@/app/[locale]/(dashboard)/dashboard/assets/lessons/types/lessons.type";
import EditDrawer from "@/app/[locale]/(dashboard)/dashboard/assets/lessons/components/EditDrawer/EditDrawer";
import FilterBar from "@/components/FilterBar/FilterBar";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/assets/lessons/components/LessonPage/useContainer";

const LessonPage = () => {
  const {
    open,
    opened,
    lessonRes,
    isLoading,
    filterForm,
    courseDropdownData,
    courseDropdownDataLoading,
    params,
    setParams,
    totalPages,
    total,
    isFetching,
    hasFilters,
    clearFilters,
  } = useContainer();
  return (
    <>
      <Stack p={10}>
        <Group justify="space-between">
          <CustomBreadCrumb
            title="Lessons"
            links={[
              { label: "Dashboard", href: DASHBOARD, isActive: true },
              { label: "Lessons", href: "", isActive: false },
            ]}
          />
          <Button
            leftSection={<IconPlus />}
            onClick={() => {
              open();
            }}
          >
            Create New Lesson
          </Button>
        </Group>

        <Box>
          <CustomTable<TLessonRes>
            isLoading={isLoading}
            noOffset={(Number(params.page) - 1) * Number(params.limit)}
            header={
              <FilterBar
                total={total}
                noun={["lesson", "lessons"]}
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
              hasFilters ? "No lessons match these filters" : "No lessons yet"
            }
            onTableRowClick={(d) => {
              open(d.id);
            }}
            rows={lessonRes || []}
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
                id: "course",
                header: "Course",
                element: (v) => {
                  return <>{v?.course?.title}</>;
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

export default LessonPage;

import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import { PlayCircleIcon } from "@phosphor-icons/react";
import InfoChip from "@/components/InfoChip/InfoChip";
import TablePagination from "@/components/TablePagination/TablePagination";
import CustomTable from "@/components/CustomTable/CustomTable";
import DropDownInput from "@/components/Inputs/DropDownInput/DropDownInput";
import { DASHBOARD } from "@/constants/DashboardRoutes";
import { ActionIcon, Button, Group, Stack, Text } from "@mantine/core";
import { IconPencil, IconPlus } from "@tabler/icons-react";
import { TVideo } from "@/app/[locale]/(dashboard)/dashboard/assets/videos/types/videos.type";
import EditDrawer from "@/app/[locale]/(dashboard)/dashboard/assets/videos/components/EditDrawer/EditDrawer";
import FilterBar from "@/components/FilterBar/FilterBar";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/assets/videos/components/VideoPage/useContainer";

const VideoPage = () => {
  const {
    open,
    opened,
    videos,
    isLoading,
    filterForm,
    courseDropdownData,
    courseDropdownDataLoading,
    lessonDropdownData,
    lessonDropdownDataLoading,
    subLessonDropdownData,
    subLessonDropdownDataLoading,
    params,
    setParams,
    totalPages,
    total,
    isFetching,
    courseId,
    lessonId,
    hasFilters,
    clearFilters,
  } = useContainer();
  return (
    <>
      <Stack p={10}>
        <Group justify="space-between">
          <CustomBreadCrumb
            title="Videos"
            links={[
              { label: "Dashboard", href: DASHBOARD, isActive: true },
              { label: "Videos", href: "", isActive: false },
            ]}
          />
          <Button
            leftSection={<IconPlus />}
            onClick={() => {
              open();
            }}
          >
            Create New Video
          </Button>
        </Group>

        <CustomTable<TVideo>
          isLoading={isLoading}
          noOffset={(Number(params.page) - 1) * Number(params.limit)}
          header={
            <FilterBar
              total={total}
              noun={["video", "videos"]}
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
              <DropDownInput
                control={filterForm.control}
                name="subLessonId"
                label="Sub lesson"
                data={subLessonDropdownData}
                placeholder={
                  lessonId ? "All sub lessons" : "Pick a lesson first"
                }
                disabled={!lessonId}
                isLoading={subLessonDropdownDataLoading}
                searchable
                clearable
                nothingFoundMessage={
                  subLessonDropdownDataLoading
                    ? "Loading…"
                    : "No sub lessons in this lesson"
                }
              />
            </FilterBar>
          }
          footer={
            <TablePagination
              page={params.page}
              totalPages={totalPages}
              limit={params.limit}
              onPageChange={(page) => setParams((prev) => ({ ...prev, page }))}
              onLimitChange={(limit) =>
                setParams((prev) => ({ ...prev, limit, page: 1 }))
              }
            />
          }
          emptyLabel={
            hasFilters ? "No videos match these filters" : "No videos yet"
          }
          onTableRowClick={(d) => {
            open(d.id);
          }}
          rows={videos || []}
          columns={[
            {
              id: "title",
              header: "Title",
              element: (v) => <Text>{v?.title}</Text>,
              columnClass: "min-w-[80px]! max-w-[120px]!",
            },
            {
              id: "intro",
              header: "Intro",
              element: (v) =>
                v?.isIntroVideo ? (
                  <InfoChip tone="info" icon={PlayCircleIcon}>
                    Intro
                  </InfoChip>
                ) : (
                  <>-</>
                ),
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
      </Stack>
      {opened && <EditDrawer />}
    </>
  );
};

export default VideoPage;

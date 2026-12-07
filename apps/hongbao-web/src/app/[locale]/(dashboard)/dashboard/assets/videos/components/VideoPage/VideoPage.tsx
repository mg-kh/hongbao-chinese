import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import { PlayCircleIcon } from "@phosphor-icons/react";
import InfoChip from "@/components/InfoChip/InfoChip";
import TablePagination from "@/components/TablePagination/TablePagination";
import CustomTable from "@/components/CustomTable/CustomTable";
import DropDownInput from "@/components/Inputs/DropDownInput/DropDownInput";
import { DASHBOARD } from "@/constants/DashboardRoutes";
import {
  ActionIcon,
  Button,
  Flex,
  Group,
  Paper,
  Stack,
  Text,
} from "@mantine/core";
import { IconPencil, IconPlus } from "@tabler/icons-react";
import { TVideo } from "../../types/videos.type";
import EditDrawer from "../EditDrawer/EditDrawer";
import useContainer from "./useContainer";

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
    hasFilters,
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
            <Paper className="overflow-hidden!">
              <Flex
                justify="end"
                gap={10}
                align="center"
                bg="var(--hb-surface)"
              >
                <Group gap={10}>
                  <DropDownInput
                    control={filterForm.control}
                    name="courseId"
                    data={courseDropdownData || []}
                    className="w-75"
                    placeholder="Choose Course"
                    isLoading={courseDropdownDataLoading}
                    clearable={true}
                  />
                  <DropDownInput
                    control={filterForm.control}
                    name="lessonId"
                    data={lessonDropdownData || []}
                    className="w-75"
                    placeholder="Choose Lesson"
                    isLoading={lessonDropdownDataLoading}
                    clearable={true}
                  />
                  <DropDownInput
                    control={filterForm.control}
                    name="subLessonId"
                    data={subLessonDropdownData || []}
                    className="w-75"
                    placeholder="Choose Sub Lesson"
                    isLoading={subLessonDropdownDataLoading}
                    clearable={true}
                  />
                </Group>
              </Flex>
            </Paper>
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

import { Link } from "@/i18n/navigation";
import { COURSE_LIST } from "@/constants/DashboardRoutes";
import {
  Anchor,
  Avatar,
  Center,
  Group,
  Paper,
  Progress,
  Skeleton,
  Stack,
  Text,
  ThemeIcon,
} from "@mantine/core";
import { IconTrophy } from "@tabler/icons-react";
import { memo } from "react";
import { TTopCourse } from "@/app/[locale]/(dashboard)/dashboard/types/dashboardOverview.type";

interface Props {
  data?: TTopCourse[];
  isLoading?: boolean;
}

const RANK_COLORS = [
  "hongbao-red",
  "hongbao-gold",
  "hongbao-orange",
  "hongbao-maroon",
  "hongbao-brown",
];

const TopCoursesList: React.FC<Props> = ({ data = [], isLoading }) => {
  // Bars are relative to the leader so the ranking reads at a glance.
  const max = data[0]?.enrollments ?? 0;

  return (
    <Paper withBorder radius="lg" p="md" h="100%">
      <Stack gap="md">
        <Group justify="space-between">
          <div>
            <Text fw={700}>Top Courses</Text>
            <Text size="xs" c="dimmed">
              Ranked by students enrolled
            </Text>
          </div>
          <Anchor component={Link} href={COURSE_LIST} size="xs" fw={600}>
            View all
          </Anchor>
        </Group>

        {isLoading ? (
          <Stack gap="md">
            {Array.from({ length: 5 }).map((_, i) => (
              <Group key={i} wrap="nowrap" gap="sm">
                <Skeleton height={28} width={28} circle />
                <Stack gap={6} flex={1}>
                  <Skeleton height={12} width="50%" />
                  <Skeleton height={6} />
                </Stack>
              </Group>
            ))}
          </Stack>
        ) : data.length === 0 ? (
          <Center mih={160}>
            <Stack align="center" gap={6}>
              <ThemeIcon variant="light" color="gray" size={40} radius="xl">
                <IconTrophy size={22} stroke={1.5} />
              </ThemeIcon>
              <Text size="sm" c="dimmed">
                No course enrollments yet
              </Text>
            </Stack>
          </Center>
        ) : (
          <Stack gap="md">
            {data.map((course, i) => {
              const color = RANK_COLORS[i % RANK_COLORS.length];
              return (
                <Group key={course.id} wrap="nowrap" gap="sm">
                  <Avatar size={28} radius="xl" color={color} variant="light">
                    <Text size="xs" fw={700} inherit>
                      {i + 1}
                    </Text>
                  </Avatar>
                  <Stack gap={6} flex={1} miw={0}>
                    <Group justify="space-between" wrap="nowrap" gap="xs">
                      <Text size="sm" fw={500} truncate title={course.title}>
                        {course.title}
                      </Text>
                      <Text size="sm" c="dimmed" fw={500} className="shrink-0">
                        {course.enrollments.toLocaleString("en-US")} students
                      </Text>
                    </Group>
                    <Progress
                      value={max ? (course.enrollments / max) * 100 : 0}
                      color={color}
                      size="sm"
                      radius="xl"
                      aria-label={`${course.title}: ${course.enrollments} students`}
                    />
                  </Stack>
                </Group>
              );
            })}
          </Stack>
        )}
      </Stack>
    </Paper>
  );
};

export default memo(TopCoursesList);

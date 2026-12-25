import { Link } from "@/i18n/navigation";
import {
  Anchor,
  Center,
  Group,
  Paper,
  Skeleton,
  Stack,
  Text,
  ThemeIcon,
} from "@mantine/core";
import { IconChartDonut } from "@tabler/icons-react";
import dynamic from "next/dynamic";
import { memo, useMemo } from "react";
import { TCategoryBreakdown } from "@/app/[locale]/(dashboard)/dashboard/types/dashboardOverview.type";

const DONUT_SIZE = 160;

const BreakdownDonut = dynamic(
  () =>
    import("@/app/[locale]/(dashboard)/dashboard/components/DashboardOverviewPage/components/CategoryBreakdownChart/components/BreakdownDonut/BreakdownDonut"),
  {
    ssr: false,
    loading: () => <Skeleton height={DONUT_SIZE} width={DONUT_SIZE} circle />,
  },
);

/** Slices beyond this many are folded into "Other" so the legend stays short. */
const MAX_SLICES = 5;

const SLICE_COLORS = [
  "hongbao-red.5",
  "hongbao-gold.5",
  "hongbao-maroon.5",
  "hongbao-orange.5",
  "hongbao-brown.4",
];
const OTHER_COLOR = "gray.5";

interface Props {
  title: string;
  unitLabel: string;
  data?: TCategoryBreakdown[];
  isLoading?: boolean;
  /** "Manage" link to the list page for this product type. */
  href: string;
}

const CategoryBreakdownChart: React.FC<Props> = ({
  title,
  unitLabel,
  data,
  isLoading,
  href,
}) => {
  const { slices, total } = useMemo(() => {
    const rows = data ?? [];
    const sum = rows.reduce((acc, d) => acc + d.count, 0);
    const head = rows.slice(0, MAX_SLICES - (rows.length > MAX_SLICES ? 1 : 0));
    const rest = rows.slice(head.length);

    const cells = head.map((d, i) => ({
      name: d.category,
      value: d.count,
      color: SLICE_COLORS[i % SLICE_COLORS.length],
    }));
    if (rest.length) {
      cells.push({
        name: `Other (${rest.length})`,
        value: rest.reduce((acc, d) => acc + d.count, 0),
        color: OTHER_COLOR,
      });
    }
    return { slices: cells, total: sum };
  }, [data]);

  return (
    <Paper withBorder radius="lg" p="md" h="100%">
      <Stack gap="md" h="100%">
        <Group justify="space-between" align="flex-start" wrap="nowrap">
          <div>
            <Text fw={700}>{title}</Text>
            {isLoading ? (
              <Skeleton height={10} width={90} mt={6} />
            ) : (
              <Text size="xs" c="dimmed">
                {total.toLocaleString("en-US")} {unitLabel}
              </Text>
            )}
          </div>
          <Anchor component={Link} href={href} size="xs" fw={600}>
            Manage
          </Anchor>
        </Group>

        {isLoading ? (
          <Stack gap="md" align="center">
            <Skeleton height={DONUT_SIZE} width={DONUT_SIZE} circle />
            <Stack gap={10} w="100%">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} height={12} />
              ))}
            </Stack>
          </Stack>
        ) : total === 0 ? (
          <Center flex={1} mih={DONUT_SIZE}>
            <Stack align="center" gap={6}>
              <ThemeIcon variant="light" color="gray" size={40} radius="xl">
                <IconChartDonut size={22} stroke={1.5} />
              </ThemeIcon>
              <Text size="sm" c="dimmed">
                No published {unitLabel} yet
              </Text>
            </Stack>
          </Center>
        ) : (
          <>
            <Center>
              <BreakdownDonut data={slices} total={total} />
            </Center>

            <Stack gap={8} mt={4}>
              {slices.map((d) => (
                <Group key={d.name} justify="space-between" wrap="nowrap">
                  <Group gap={8} wrap="nowrap" miw={0}>
                    <span
                      className="inline-block size-2.5 shrink-0 rounded-full"
                      style={{
                        backgroundColor: `var(--mantine-color-${d.color.replace(".", "-")})`,
                      }}
                    />
                    <Text size="sm" c="dimmed" truncate>
                      {d.name}
                    </Text>
                  </Group>
                  <Group gap={6} wrap="nowrap">
                    <Text size="sm" fw={600}>
                      {d.value.toLocaleString("en-US")}
                    </Text>
                    <Text size="xs" c="dimmed" w={34} ta="right">
                      {Math.round((d.value / total) * 100)}%
                    </Text>
                  </Group>
                </Group>
              ))}
            </Stack>
          </>
        )}
      </Stack>
    </Paper>
  );
};

export default memo(CategoryBreakdownChart);

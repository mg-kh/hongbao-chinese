import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import { ActionIcon, Group, Text, Tooltip } from "@mantine/core";
import { IconRefresh } from "@tabler/icons-react";
import dayjs from "dayjs";
import { memo } from "react";

interface Props {
  /** ms timestamp of the last successful fetch; 0 before the first one. */
  updatedAt: number;
  isFetching: boolean;
  onRefresh: () => void;
}

const OverviewHeader: React.FC<Props> = ({
  updatedAt,
  isFetching,
  onRefresh,
}) => (
  <Group justify="space-between" align="center" wrap="wrap">
    <CustomBreadCrumb title="Dashboard" />

    <Group gap="xs" wrap="nowrap">
      {updatedAt > 0 && (
        <Text size="xs" c="dimmed">
          Updated {dayjs(updatedAt).format("h:mm A")}
        </Text>
      )}
      <Tooltip label="Refresh" withArrow openDelay={300}>
        <ActionIcon
          variant="default"
          radius="md"
          size="lg"
          onClick={onRefresh}
          loading={isFetching}
          aria-label="Refresh dashboard"
        >
          <IconRefresh size={18} stroke={1.75} />
        </ActionIcon>
      </Tooltip>
    </Group>
  </Group>
);

export default memo(OverviewHeader);

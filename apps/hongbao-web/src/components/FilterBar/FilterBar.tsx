import { Button, Group, Paper, SimpleGrid, Stack, Text } from "@mantine/core";
import { IconX } from "@tabler/icons-react";
import React from "react";

interface Props {
  /** The filter inputs; each one takes a grid cell. */
  children: React.ReactNode;
  /** Total rows matching the current filters. */
  total: number;
  /** What a row is called: [singular, plural], e.g. ["video", "videos"]. */
  noun: [string, string];
  isLoading?: boolean;
  /** A refetch is running with the old rows still on screen. */
  isFetching?: boolean;
  hasFilters: boolean;
  onClear: () => void;
}

/**
 * The filter area above every dashboard list: labelled inputs in a
 * responsive grid, then a result count and a "Clear filters" button.
 */
const FilterBar: React.FC<Props> = ({
  children,
  total,
  noun: [singular, plural],
  isLoading = false,
  isFetching = false,
  hasFilters,
  onClear,
}) => {
  return (
    <Paper className="overflow-hidden!">
      <Stack gap={8} p={12} bg="var(--hb-surface)">
        <SimpleGrid cols={{ base: 1, sm: 2, md: 3, xl: 4 }} spacing={10}>
          {children}
        </SimpleGrid>
        <Group justify="space-between" gap={10}>
          <Text size="sm" c="dimmed">
            {isLoading
              ? `Loading ${plural}…`
              : `${total} ${total === 1 ? singular : plural}${
                  hasFilters ? " match these filters" : ""
                }`}
            {!isLoading && isFetching && " · updating…"}
          </Text>
          {hasFilters && (
            <Button
              variant="subtle"
              size="xs"
              leftSection={<IconX size={14} />}
              onClick={onClear}
            >
              Clear filters
            </Button>
          )}
        </Group>
      </Stack>
    </Paper>
  );
};

export default FilterBar;

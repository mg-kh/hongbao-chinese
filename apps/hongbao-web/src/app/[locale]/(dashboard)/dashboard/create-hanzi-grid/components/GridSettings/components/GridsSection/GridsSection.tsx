"use client";

import { Paper, Stack, Text } from "@mantine/core";
import AutosaveIndicator from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/components/AutosaveIndicator/AutosaveIndicator";
import RowsFields from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/components/GridSettings/components/GridsSection/components/RowsFields/RowsFields";

/**
 * Single list of rows. Sheets are paginated automatically in the PDF, so the
 * form keeps exactly one entry in `pages` (the persisted draft shape).
 */
const GridsSection = ({ isRestored }: { isRestored: boolean }) => (
  <Paper withBorder p="md" radius="md" bg="var(--hb-surface)">
    <Stack gap={2} mb="sm">
      <Text fw={600}>Rows</Text>
      <AutosaveIndicator enabled={isRestored} />
    </Stack>
    <RowsFields pageIndex={0} />
  </Paper>
);

export default GridsSection;

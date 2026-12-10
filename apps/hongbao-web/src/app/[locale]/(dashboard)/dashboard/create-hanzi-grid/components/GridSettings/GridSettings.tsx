import { Stack } from "@mantine/core";
import GeneralSection from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/components/GridSettings/components/GeneralSection/GeneralSection";
import GridsSection from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/components/GridSettings/components/GridsSection/GridsSection";

const GridSettings = ({ isRestored }: { isRestored: boolean }) => {
  return (
    <Stack p="md" gap="md">
      <GeneralSection />
      <GridsSection isRestored={isRestored} />
    </Stack>
  );
};

export default GridSettings;

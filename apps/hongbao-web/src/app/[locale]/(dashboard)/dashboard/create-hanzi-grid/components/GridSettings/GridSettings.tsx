import { Stack } from "@mantine/core";
import GeneralSection from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/components/GridSettings/components/GeneralSection/GeneralSection";
import GridsSection from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/components/GridSettings/components/GridsSection/GridsSection";

const GridSettings = () => {
  return (
    <>
      <Stack p={10}>
        <GeneralSection />
        <GridsSection />
      </Stack>
    </>
  );
};

export default GridSettings;

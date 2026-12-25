"use client";

import { Affix, Box, Button, Flex } from "@mantine/core";
import { IconLayoutSidebarRightExpand } from "@tabler/icons-react";
import { FormProvider } from "react-hook-form";
import GridSettings from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/components/GridSettings/GridSettings";
import LivePreview from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/components/LivePreview/LivePreview";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/useContainer";

const CreateHanziGrid = () => {
  const { form, isRestored, showPreview, togglePreview } = useContainer();
  return (
    <FormProvider {...form}>
      <Flex
        className="h-full"
        direction={{ base: "column", lg: "row" }}
        align="stretch"
      >
        <Box
          className={
            showPreview
              ? "w-full shrink-0 lg:w-5/12"
              : "mx-auto w-full max-w-3xl shrink-0"
          }
        >
          <GridSettings isRestored={isRestored} />
        </Box>
        {showPreview && (
          <Box className="h-[75vh] w-full shrink-0 self-start lg:sticky! lg:top-15! lg:h-[calc(100vh-60px)] lg:w-7/12">
            <LivePreview onHide={togglePreview} />
          </Box>
        )}
      </Flex>
      {!showPreview && (
        <Affix position={{ bottom: 20, right: 20 }}>
          <Button
            leftSection={<IconLayoutSidebarRightExpand size={16} />}
            onClick={togglePreview}
            radius="xl"
            className="shadow-lg"
          >
            Show preview
          </Button>
        </Affix>
      )}
    </FormProvider>
  );
};

export default CreateHanziGrid;

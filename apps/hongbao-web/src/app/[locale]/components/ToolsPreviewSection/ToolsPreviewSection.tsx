"use client";

import { Paper, Stack, Tabs } from "@mantine/core";
import StrokeStyle from "@/app/[locale]/components/ToolsPreviewSection/components/StrokeStyle/StrokeStyle";
import DailyLesson from "@/app/[locale]/components/ToolsPreviewSection/components/DailyLesson/DailyLesson";
import { useTranslations } from "next-intl";
import { trackEvent } from "@/lib/analytics";

const ToolsPreviewSection = () => {
  const t = useTranslations("Home.ToolsPreviewSection");
  return (
    <Paper
      shadow="xl"
      p={20}
      bdrs={24}
      withBorder
      className="border-white/60! bg-surface/90! backdrop-blur-sm!"
    >
      <Stack>
        <Tabs
          variant="pills"
          defaultValue="stroke-style"
          onChange={(tab) => {
            if (tab) trackEvent("tools_preview_tab_select", { tab });
          }}
        >
          <Tabs.List
            className="border! border-hongbao-red-100 rounded-[15px] w-fit!"
            p={5}
          >
            <Tabs.Tab bdrs={15} value="stroke-style" color="hongbao-red">
              {t("stroke_styles_tab")}
            </Tabs.Tab>
            <Tabs.Tab bdrs={15} value="lesson" color="hongbao-red">
              {t("todays_lesson_tab")}
            </Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="stroke-style">
            <StrokeStyle />
          </Tabs.Panel>
          <Tabs.Panel value="lesson">
            <DailyLesson />
          </Tabs.Panel>
        </Tabs>
      </Stack>
    </Paper>
  );
};

export default ToolsPreviewSection;

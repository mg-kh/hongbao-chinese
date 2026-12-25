"use client";

import RichTextContent from "@/components/RichTextContent/RichTextContent";
import { Badge, Box, Group, Image, Stack, Tabs, Text } from "@mantine/core";
import {
  BookOpenIcon,
  MegaphoneIcon,
  FolderOpenIcon,
  InfoIcon,
  VideoIcon,
} from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import useContainer from "@/app/[locale]/(protected)/(learn)/profile/[userId]/learn/[courseId]/useContainer";
import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import { htmlToPlainText } from "@/utils/questionPreview";
import CourseResources from "@/app/[locale]/(protected)/(learn)/profile/[userId]/learn/[courseId]/components/CourseResources/CourseResources";

const Page = () => {
  const { courseDetail } = useContainer();
  const { userId } = useParams();
  const t = useTranslations("Learn.CoursePage");
  const tc = useTranslations("Learn.Common");

  return (
    <div className="w-full min-w-0">
      <Stack gap={18}>
        <CustomBreadCrumb
          links={[
            {
              label: tc("profile"),
              href: `/profile/${userId}`,
              isActive: true,
            },
            {
              label: tc("my_courses"),
              href: `/profile/${userId}/my-purchases?type=course`,
              isActive: true,
            },
            {
              label: courseDetail?.title || tc("course"),
              href: "",
              isActive: false,
            },
          ]}
        />
        {courseDetail?.announcement &&
          htmlToPlainText(courseDetail.announcement) && (
            <Group
              wrap="nowrap"
              align="flex-start"
              gap={12}
              p={16}
              className="rounded-2xl! bg-hongbao-red-50! ring-1! ring-hongbao-red-100! dark:bg-white/5! dark:ring-white/10!"
            >
              <Box className="flex! h-9! w-9! shrink-0! items-center! justify-center! rounded-full! bg-hongbao-red-600! text-white!">
                <MegaphoneIcon size={18} weight="fill" />
              </Box>
              <Stack gap={2} className="min-w-0! flex-1!">
                <Text
                  size="sm"
                  fw={700}
                  className="text-hongbao-red-700! dark:text-night-red!"
                >
                  {t("announcement")}
                </Text>
                <RichTextContent
                  html={courseDetail.announcement}
                  className="rte-content"
                />
              </Stack>
            </Group>
          )}
        <Box className="relative! w-full! aspect-video! rounded-2xl! overflow-hidden! bg-gradient-to-br! from-hongbao-red-600! via-hongbao-red-700! to-hongbao-maroon-800!">
          {courseDetail?.imageUrl ? (
            <>
              <Image
                src={courseDetail.imageUrl}
                alt={courseDetail.title}
                fit="cover"
                className="absolute! inset-0! h-full! w-full!"
              />
              {/* Darken the bottom so the title stays readable on any photo. */}
              <Box className="pointer-events-none absolute! inset-0! bg-gradient-to-t! from-black/70! via-black/20! to-transparent!" />
            </>
          ) : (
            <Box className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.16)_1px,transparent_0)] bg-[length:22px_22px]" />
          )}
          <Stack
            gap={10}
            justify="end"
            className="absolute! inset-0! p-5! sm:p-7!"
          >
            {courseDetail?.level && (
              <Badge
                variant="filled"
                size="lg"
                radius="md"
                className="w-fit! bg-surface/95! text-hongbao-red-700! dark:text-night-red!"
              >
                {courseDetail.level}
              </Badge>
            )}
            <Text
              fw={800}
              c="white"
              className="text-xl! sm:text-3xl! leading-tight!"
              lineClamp={2}
            >
              {courseDetail?.title}
            </Text>
          </Stack>
        </Box>

        <Group gap={8}>
          <Badge
            size="lg"
            radius="md"
            variant="light"
            color="hongbao-red"
            leftSection={<BookOpenIcon size={13} weight="fill" />}
          >
            {t("lesson_count", { count: courseDetail?.lessonCount || 0 })}
          </Badge>
          <Badge
            size="lg"
            radius="md"
            variant="light"
            color="hongbao-orange"
            leftSection={<VideoIcon size={13} weight="fill" />}
          >
            {t("video_count", { count: courseDetail?.videoCount || 0 })}
          </Badge>
        </Group>

        <Tabs defaultValue="overview" color="hongbao-red" keepMounted={false}>
          <Tabs.List className="flex-nowrap! overflow-x-auto!">
            <Tabs.Tab
              value="overview"
              leftSection={<InfoIcon size={16} />}
              className="shrink-0!"
            >
              {t("overview_tab")}
            </Tabs.Tab>
            <Tabs.Tab
              value="resources"
              leftSection={<FolderOpenIcon size={16} />}
              rightSection={
                courseDetail?.resources?.length ? (
                  <Badge size="sm" variant="light" color="hongbao-red">
                    {courseDetail.resources.length}
                  </Badge>
                ) : null
              }
              className="shrink-0!"
            >
              {t("resources_tab")}
            </Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="overview" pt={16}>
            {(courseDetail?.descriptionDetail || courseDetail?.description) && (
              <RichTextContent
                html={
                  courseDetail.descriptionDetail || courseDetail.description
                }
                className="rte-content"
              />
            )}
          </Tabs.Panel>
          <Tabs.Panel value="resources" pt={16}>
            <CourseResources resources={courseDetail?.resources} />
          </Tabs.Panel>
        </Tabs>
      </Stack>
    </div>
  );
};

export default Page;

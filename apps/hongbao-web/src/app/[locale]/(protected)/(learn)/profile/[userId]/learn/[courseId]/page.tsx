"use client";

import RichTextContent from "@/components/RichTextContent/RichTextContent";
import { Badge, Box, Group, Image, Stack, Text } from "@mantine/core";
import { BookOpenIcon, VideoIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import useContainer from "@/app/[locale]/(protected)/(learn)/profile/[userId]/learn/[courseId]/useContainer";
import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";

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

        {(courseDetail?.descriptionDetail || courseDetail?.description) && (
          <RichTextContent
            html={courseDetail.descriptionDetail || courseDetail.description}
            className="rte-content"
          />
        )}
      </Stack>
    </div>
  );
};

export default Page;

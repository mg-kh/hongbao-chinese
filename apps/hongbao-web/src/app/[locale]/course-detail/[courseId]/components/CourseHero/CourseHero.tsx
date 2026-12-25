import CoursePreview from "@/app/[locale]/course-detail/[courseId]/components/CoursePreview/CoursePreview";
import DetailHero from "@/components/DetailHero/DetailHero";
import { TCourseVideos } from "@/hooks/global-data-fetching/useCourseDetail";
import {
  BookOpenIcon,
  SealQuestionIcon,
  VideoIcon,
} from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  title?: string;
  level?: string;
  previewVideo?: TCourseVideos;
  moduleCount: number;
  videoCount: number;
  quizCount: number;
}

const CourseHero: React.FC<Props> = ({
  title,
  level,
  previewVideo,
  moduleCount,
  videoCount,
  quizCount,
}) => {
  const t = useTranslations("CourseDetail.PageComponent");

  const stats = [
    {
      key: "modules",
      icon: <BookOpenIcon size={16} weight="fill" />,
      label: t("modules", { count: moduleCount }),
    },
    {
      key: "videos",
      icon: <VideoIcon size={16} weight="fill" />,
      label: t("videos", { count: videoCount }),
    },
    ...(quizCount > 0
      ? [
          {
            key: "quizzes",
            icon: <SealQuestionIcon size={16} weight="fill" />,
            label: t("quizzes", { count: quizCount }),
          },
        ]
      : []),
  ];

  return (
    <DetailHero
      title={title}
      badge={level}
      stats={stats}
      media={<CoursePreview video={previewVideo} className="rounded-[20px]!" />}
    />
  );
};

export default CourseHero;

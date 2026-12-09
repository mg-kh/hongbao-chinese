import {
  CourseTypeIcon,
  MockTestTypeIcon,
} from "@/components/icons/productTypeIcons";
import LessonIcon from "@/components/icons/LessonIcon";
import QuizIcon from "@/components/icons/QuizIcon";
import SpaceRepeatIcon from "@/components/icons/SpaceRepeatIcon";
import VideoPlayIcon from "@/components/icons/VideoPlayIcon";
import { Box, Container, Space } from "@mantine/core";
import { IconDeviceGamepad2 } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import SectionTitle from "@/components/SectionTitle/SectionTitle";
import StatusCard, {
  StatusCardColor,
} from "@/app/[locale]/components/WeOffer/components/StatusCard/StatusCard";
import React from "react";

type OfferKey =
  | "courses"
  | "lessons"
  | "videos"
  | "quizzes"
  | "mock_test"
  | "spaced_repetition"
  | "games";

const offers: {
  key: OfferKey;
  icon: React.ElementType<{ className?: string }>;
  color: StatusCardColor;
  href: string;
  count?: number;
}[] = [
  {
    key: "courses",
    icon: CourseTypeIcon,
    color: "red",
    href: "/shop?type=course",
  },
  {
    key: "lessons",
    icon: LessonIcon,
    color: "gold",
    href: "/shop?type=course",
    count: 10,
  },
  {
    key: "videos",
    icon: VideoPlayIcon,
    color: "orange",
    href: "/shop?type=course",
    count: 20,
  },
  {
    key: "quizzes",
    icon: QuizIcon,
    color: "maroon",
    href: "/shop?type=course",
    count: 20,
  },
  {
    key: "mock_test",
    icon: MockTestTypeIcon,
    color: "brown",
    href: "/shop?type=mock-test",
  },
  {
    key: "spaced_repetition",
    icon: SpaceRepeatIcon,
    color: "cream",
    href: "/shop?type=flashcard",
  },
  {
    key: "games",
    icon: IconDeviceGamepad2,
    color: "red",
    href: "/games",
  },
];

const WeOffer = () => {
  const t = useTranslations("Home.WeOffer");
  return (
    <Box>
      <Container size={"xl"} px={{ base: 16, sm: 24 }}>
        <Box py={{ base: 40, md: 60 }}>
          <SectionTitle
            eyebrow={t("eyebrow")}
            title={t("title")}
            subtitle={t("subtitle")}
            align="center"
          />
          <Space h={{ base: 32, sm: 48 }} />
          <div className="grid! grid-cols-1! sm:grid-cols-2! lg:grid-cols-3! gap-3! sm:gap-5! lg:gap-6! max-w-[1080px]! mx-auto!">
            {offers.map(({ key, icon, color, href, count }) => (
              <StatusCard
                key={key}
                title={t(`items.${key}.title`)}
                description={t(`items.${key}.description`)}
                tag={t(`items.${key}.tag`)}
                ctaLabel={t("explore")}
                href={href}
                icon={icon}
                color={color}
                count={count}
              />
            ))}
          </div>
        </Box>
      </Container>
    </Box>
  );
};

export default WeOffer;

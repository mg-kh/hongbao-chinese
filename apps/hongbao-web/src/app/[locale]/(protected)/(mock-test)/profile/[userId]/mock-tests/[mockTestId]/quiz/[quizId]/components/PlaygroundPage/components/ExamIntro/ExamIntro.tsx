import {
  TExamPart,
  TMockTestQuiz,
} from "@/app/[locale]/(protected)/(mock-test)/profile/[userId]/mock-tests/[mockTestId]/quiz/[quizId]/components/PlaygroundPage/types/mock-test-play.type";
import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import { MockTestTypeIcon } from "@/components/icons/productTypeIcons";
import { Link } from "@/i18n/navigation";
import { countSubQuestions } from "@/utils/quizGrading";
import { Button, Paper, Text } from "@mantine/core";
import {
  ArrowLeftIcon,
  ClockIcon,
  HeadphonesIcon,
  InfoIcon,
  ListNumbersIcon,
  PlayIcon,
  StackIcon,
} from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  quiz: TMockTestQuiz;
  parts: TExamPart[];
  totalMinutes: number;
  hasUntimedPart: boolean;
  onStart: () => void;
  backHref: string;
  mockTestsHref: string;
}

/** The cover page: what's in the set and the rules, before the clock starts. */
const ExamIntro: React.FC<Props> = ({
  quiz,
  parts,
  totalMinutes,
  hasUntimedPart,
  onStart,
  backHref,
  mockTestsHref,
}) => {
  const t = useTranslations("MockTestPlay");
  const hasAudio = parts.some((p) => p.audioUrl);
  const hasTimedPart = parts.some((p) => p.timeLimit);
  // Counts every sub question (matching rows, multiple-choice blocks).
  const totalQuestions = parts.reduce(
    (n, p) => n + countSubQuestions(p.questions),
    0,
  );

  const stats = [
    {
      icon: <StackIcon size={16} weight="fill" />,
      label: t("Intro.parts", { count: parts.length }),
    },
    {
      icon: <ListNumbersIcon size={16} weight="bold" />,
      label: t("Intro.questions", { count: totalQuestions }),
    },
    {
      icon: <ClockIcon size={16} weight="fill" />,
      label: totalMinutes
        ? hasUntimedPart
          ? t("Intro.total_time_plus", { minutes: totalMinutes })
          : t("Intro.total_time", { minutes: totalMinutes })
        : t("Intro.untimed"),
    },
  ];

  return (
    <div className="flex! flex-col! gap-5!">
      <CustomBreadCrumb
        title={quiz.title}
        links={[
          {
            label: t("breadcrumb_mock_tests"),
            href: mockTestsHref,
            isActive: true,
          },
          { label: quiz.mockTest.title, href: backHref, isActive: true },
          { label: quiz.title, href: "", isActive: false },
        ]}
      />

      <Paper
        withBorder
        bdrs={24}
        className="overflow-hidden! border-gray-200! bg-surface!"
      >
        {/* cover */}
        <div className="flex! flex-col! gap-4! border-b! border-gray-100! bg-linear-to-br! from-hongbao-red-50/70! via-surface! to-hongbao-gold-50/60! p-6! sm:p-8!">
          <div className="flex! h-12! w-12! items-center! justify-center! rounded-2xl! bg-hongbao-red-600! text-white! shadow-sm!">
            <MockTestTypeIcon size={24} weight="fill" />
          </div>
          <div className="flex! flex-col! gap-1.5!">
            <Text
              size="xs"
              fw={700}
              c="gray.6"
              className="uppercase! tracking-[0.12em]!"
            >
              {quiz.mockTest.title}
            </Text>
            <Text
              fw={800}
              className="text-2xl! leading-tight! text-gray-900! sm:text-3xl!"
            >
              {quiz.title}
            </Text>
            {quiz.description && (
              <Text
                size="sm"
                c="gray.6"
                className="max-w-2xl! leading-relaxed!"
              >
                {quiz.description}
              </Text>
            )}
          </div>
          <div className="flex! flex-wrap! gap-2!">
            {stats.map((s) => (
              <div
                key={s.label}
                className="flex! items-center! gap-1.5! rounded-full! border! border-gray-200! bg-surface! px-3! py-1.5! text-xs! font-semibold! text-gray-700!"
              >
                <span className="text-hongbao-red-600! dark:text-night-red!">
                  {s.icon}
                </span>
                {s.label}
              </div>
            ))}
          </div>
        </div>

        <div className="grid! grid-cols-1! gap-6! p-6! sm:p-8! md:grid-cols-[minmax(0,1fr)_280px]!">
          {/* parts */}
          <div className="flex! flex-col! gap-3!">
            <Text fw={700} c="gray.8">
              {t("Intro.whats_inside")}
            </Text>
            <ol className="m-0! flex! list-none! flex-col! gap-2! p-0!">
              {parts.map((part, i) => (
                <li
                  key={part.id}
                  className="flex! items-center! gap-3! rounded-2xl! border! border-gray-200! p-3.5!"
                >
                  <div className="flex! h-9! w-9! shrink-0! items-center! justify-center! rounded-xl! bg-gray-100! text-sm! font-bold! text-gray-600!">
                    {i + 1}
                  </div>
                  <div className="flex! min-w-0! flex-1! flex-col!">
                    <Text fw={600} size="sm" c="gray.8" lineClamp={1}>
                      {part.title ?? t("Exam.default_part")}
                    </Text>
                    <Text size="xs" c="gray.6">
                      {t("Intro.questions", {
                        count: countSubQuestions(part.questions),
                      })}
                    </Text>
                  </div>
                  <div className="flex! shrink-0! items-center! gap-2!">
                    {part.audioUrl && (
                      <span
                        title={t("Intro.listening")}
                        className="flex! h-7! w-7! items-center! justify-center! rounded-lg! bg-hongbao-gold-50! text-hongbao-gold-700! dark:text-night-gold!"
                      >
                        <HeadphonesIcon size={14} weight="fill" />
                        <span className="sr-only!">{t("Intro.listening")}</span>
                      </span>
                    )}
                    <span className="flex! items-center! gap-1! text-xs! font-semibold! text-gray-600!">
                      <ClockIcon size={13} />
                      {part.timeLimit
                        ? t("Intro.minutes", { minutes: part.timeLimit })
                        : t("Intro.no_limit")}
                    </span>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* rules + start */}
          <div className="flex! flex-col! gap-4!">
            <div className="flex! flex-col! gap-3! rounded-2xl! bg-gray-50! p-4!">
              <Text
                size="sm"
                fw={700}
                c="gray.8"
                className="flex! items-center! gap-1.5!"
              >
                <InfoIcon
                  size={16}
                  weight="fill"
                  className="text-hongbao-red-600! dark:text-night-red!"
                />
                {t("Intro.before_you_start")}
              </Text>
              <ul className="m-0! flex! list-disc! flex-col! gap-2! pl-4! text-xs! leading-relaxed! text-gray-600!">
                {hasTimedPart && <li>{t("Intro.rule_timer")}</li>}
                <li>{t("Intro.rule_forward")}</li>
                {hasAudio && <li>{t("Intro.rule_audio")}</li>}
                <li>{t("Intro.rule_stay")}</li>
              </ul>
            </div>
            <Button
              size="md"
              radius="md"
              color="hongbao-red"
              fullWidth
              leftSection={<PlayIcon size={16} weight="fill" />}
              onClick={onStart}
            >
              {t("Intro.start")}
            </Button>
            <Button
              component={Link}
              href={backHref}
              variant="subtle"
              color="gray"
              radius="md"
              fullWidth
              leftSection={<ArrowLeftIcon size={14} />}
            >
              {t("back_to_sets")}
            </Button>
          </div>
        </div>
      </Paper>
    </div>
  );
};

export default ExamIntro;

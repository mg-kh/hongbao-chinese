"use client";

import { PRODUCT_TYPE_COLORS } from "@/constants/productTypeColors";
import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import { MockTestTypeIcon } from "@/components/icons/productTypeIcons";
import LoaderComponent from "@/components/LoaderComponent/LoaderComponent";
import { Badge, Paper, Text } from "@mantine/core";
import { CalendarDotIcon, ListNumbersIcon } from "@phosphor-icons/react";
import { isEmpty } from "lodash";
import { useTranslations } from "next-intl";
import React from "react";
import MockTestAccessState from "@/app/[locale]/(protected)/(profile)/profile/[userId]/mock-tests/[mockTestId]/components/MockTestDetailPage/components/MockTestAccessState/MockTestAccessState";
import QuestionSetItem from "@/app/[locale]/(protected)/(profile)/profile/[userId]/mock-tests/[mockTestId]/components/MockTestDetailPage/components/QuestionSetItem/QuestionSetItem";
import useContainer from "@/app/[locale]/(protected)/(profile)/profile/[userId]/mock-tests/[mockTestId]/components/MockTestDetailPage/useContainer";

const MockTestDetailPage: React.FC = () => {
  const {
    isLoading,
    accessError,
    mockTestDetail,
    quizzes,
    accessUntil,
    profileHref,
    mockTestsHref,
    playHref,
  } = useContainer();
  const t = useTranslations("Profile.MockTestDetail");

  if (isLoading) return <LoaderComponent />;

  if (accessError) {
    return <MockTestAccessState error={accessError} backHref={mockTestsHref} />;
  }

  return (
    <div className="flex! flex-1! flex-col! gap-6!">
      <CustomBreadCrumb
        title={mockTestDetail?.title ?? ""}
        links={[
          { label: t("breadcrumb_profile"), href: profileHref, isActive: true },
          {
            label: t("breadcrumb_mock_tests"),
            href: mockTestsHref,
            isActive: true,
          },
          {
            label: mockTestDetail?.title ?? "",
            href: "",
            isActive: false,
          },
        ]}
      />

      {/* summary */}
      <Paper withBorder bdrs={20} className="border-gray-200! p-5! sm:p-6!">
        <div className="flex! items-start! gap-4!">
          <div
            className={`flex! h-12! w-12! shrink-0! items-center! justify-center! rounded-2xl! ${PRODUCT_TYPE_COLORS["mock-test"].tile}`}
          >
            <MockTestTypeIcon size={24} weight="fill" />
          </div>
          <div className="flex! min-w-0! flex-1! flex-col! gap-2!">
            {mockTestDetail?.category && (
              <Badge
                size="xs"
                variant="light"
                color="hongbao-gold"
                className="self-start!"
              >
                {mockTestDetail.category.name}
              </Badge>
            )}
            <Text fw={800} size="lg" c="gray.9" className="leading-snug!">
              {mockTestDetail?.title}
            </Text>
            {mockTestDetail?.description && (
              <Text size="sm" c="gray.6" className="leading-relaxed!">
                {mockTestDetail.description}
              </Text>
            )}
            <div className="flex! flex-wrap! gap-x-4! gap-y-1! pt-1!">
              <Text
                size="xs"
                c="gray.6"
                className="flex! items-center! gap-1.5!"
              >
                <ListNumbersIcon size={14} />
                {t("summary", {
                  sets: quizzes.length,
                  questions: mockTestDetail?.questionCount ?? 0,
                })}
              </Text>
              <Text
                size="xs"
                c="gray.6"
                className="flex! items-center! gap-1.5!"
              >
                <CalendarDotIcon size={14} />
                {accessUntil
                  ? t("access_until", { date: accessUntil })
                  : t("lifetime")}
              </Text>
            </div>
          </div>
        </div>
      </Paper>

      {/* old question sets */}
      <div className="flex! flex-col! gap-3!">
        <Text fw={700} c="gray.8">
          {t("question_sets")}
        </Text>
        {isEmpty(quizzes) ? (
          <Paper
            withBorder
            bdrs={16}
            className="border-dashed! border-gray-300! bg-gray-50/60! p-8!"
          >
            <Text ta="center" size="sm" c="gray.6">
              {t("empty")}
            </Text>
          </Paper>
        ) : (
          quizzes.map((quiz, index) => (
            <QuestionSetItem
              key={quiz.id}
              quiz={quiz}
              index={index}
              href={playHref(quiz.id)}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default MockTestDetailPage;

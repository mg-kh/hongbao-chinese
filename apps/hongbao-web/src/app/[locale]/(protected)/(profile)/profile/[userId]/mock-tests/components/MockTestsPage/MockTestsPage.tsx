"use client";

import CourseCard from "@/app/[locale]/(protected)/(profile)/profile/[userId]/components/CourseCard/CourseCard";
import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import { MockTestTypeIcon } from "@/components/icons/productTypeIcons";
import LoaderComponent from "@/components/LoaderComponent/LoaderComponent";
import { Link } from "@/i18n/navigation";
import { Button, Pagination, Paper, Text } from "@mantine/core";
import { ArrowRightIcon } from "@phosphor-icons/react";
import { isEmpty } from "lodash";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import React from "react";
import useContainer from "./useContainer";

const MockTestsPage: React.FC = () => {
  const { isLoading, isFetching, page, setPage, totalPages, mockTests } =
    useContainer();
  const { userId } = useParams();
  const t = useTranslations("Profile.MockTests");

  return (
    <div className="flex! flex-1! flex-col! gap-6!">
      {/* page header */}
      <div className="flex! flex-wrap! items-center! justify-between! gap-3!">
        <CustomBreadCrumb
          title={t("title")}
          links={[
            {
              label: t("breadcrumb_profile"),
              href: `/profile/${userId}`,
              isActive: true,
            },
            { label: t("title"), href: "", isActive: false },
          ]}
        />
        <Button
          component={Link}
          href="/shop?type=mock-test"
          color="hongbao-red"
          radius="md"
          size="sm"
          rightSection={<ArrowRightIcon size={14} />}
          className="w-full! shrink-0! sm:w-auto!"
        >
          {t("buy")}
        </Button>
      </div>

      {/* list */}
      {isLoading ? (
        <LoaderComponent />
      ) : isEmpty(mockTests) ? (
        <Paper
          withBorder
          bdrs={20}
          className="border-dashed! border-gray-300! bg-gray-50/60! p-7! sm:p-10!"
        >
          <div className="flex! flex-col! items-center! gap-3.5!">
            <div className="flex! h-14! w-14! items-center! justify-center! rounded-2xl! bg-hongbao-gold-50! text-hongbao-gold-700!">
              <MockTestTypeIcon size={26} weight="fill" />
            </div>
            <Text ta="center" c="gray.7">
              {t("empty")}
            </Text>
            <Button
              component={Link}
              href="/shop?type=mock-test"
              color="hongbao-red"
              rightSection={<ArrowRightIcon size={15} />}
              className="w-full! sm:w-auto!"
            >
              {t("buy")}
            </Button>
          </div>
        </Paper>
      ) : (
        <div
          className={`grid! grid-cols-1! gap-3! transition-opacity! duration-200! sm:grid-cols-2! md:grid-cols-3! ${isFetching ? "opacity-60!" : ""}`}
        >
          {mockTests.map((m) => (
            <CourseCard key={m.id} data={m} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex! justify-center!">
          <Pagination
            total={totalPages}
            value={page}
            onChange={(value) => {
              setPage(value);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            color="hongbao-red"
            radius="md"
            siblings={1}
            boundaries={1}
          />
        </div>
      )}
    </div>
  );
};

export default MockTestsPage;

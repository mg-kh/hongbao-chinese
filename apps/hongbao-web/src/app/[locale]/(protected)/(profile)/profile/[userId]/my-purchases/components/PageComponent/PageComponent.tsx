"use client";

import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import LoaderComponent from "@/components/LoaderComponent/LoaderComponent";
import {
  Box,
  Button,
  Group,
  Pagination,
  Paper,
  SegmentedControl,
  SimpleGrid,
  Stack,
  Tabs,
  Text,
} from "@mantine/core";
import {
  ArrowRightIcon,
  RowsIcon,
  ShoppingCartIcon,
  SquaresFourIcon,
} from "@phosphor-icons/react";
import { isEmpty } from "lodash";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useParams } from "next/navigation";
import CourseCard from "@/app/[locale]/(protected)/(profile)/profile/[userId]/components/CourseCard/CourseCard";
import useContainer from "@/app/[locale]/(protected)/(profile)/profile/[userId]/my-purchases/components/PageComponent/useContainer";

/** Message keys for the copy shown when a type filter turns up nothing. */
const emptyByType = {
  all: "empty.all",
  course: "empty.course",
  flashcard: "empty.flashcard",
  "mock-test": "empty.mock_test",
} as const;

const PageComponent = () => {
  const {
    isLoading,
    isFetching,
    stats,
    page,
    setPage,
    totalPages,
    filteredCourses,
    type,
    setType,
    typeFilters,
    shopHref,
    layout,
    setLayout,
  } = useContainer();
  const { userId } = useParams();
  const t = useTranslations("Profile.MyPurchases");

  return (
    <Stack gap={24} pb={{ base: 32, md: 48 }} className="flex-1!">
      {/* page header */}
      <Group justify="space-between" align="center" wrap="wrap" gap={12}>
        <CustomBreadCrumb
          title={t("title")}
          links={[
            {
              label: t("breadcrumb_profile"),
              href: `/profile/${userId}`,
              isActive: true,
            },
            { label: t("breadcrumb_my_purchases"), href: "", isActive: false },
          ]}
        />
        <Button
          component={Link}
          href={shopHref}
          color="hongbao-red"
          radius="md"
          size="sm"
          rightSection={<ArrowRightIcon size={14} />}
          className="shrink-0!"
        >
          {t("buy")}
        </Button>
      </Group>

      {/* product type filter - server-side, also resets paging */}
      <Tabs
        value={type}
        onChange={(value) => value && setType(value as typeof type)}
        color="hongbao-red"
        aria-label={t("type_filter_label")}
      >
        <Tabs.List className="flex-nowrap! overflow-x-auto!">
          {typeFilters.map((f) => (
            <Tabs.Tab key={f.value} value={f.value} className="shrink-0!">
              {f.label}
            </Tabs.Tab>
          ))}
        </Tabs.List>
      </Tabs>

      {/* item count for the selected type + grid / row layout switcher */}
      {stats.total > 0 && !isLoading && (
        <Group justify="space-between" align="center" wrap="nowrap" gap={8}>
          <Text size="sm" c="gray.6">
            {t.rich("showing_count", {
              count: stats.total,
              b: (chunks) => (
                <Text span fw={700} c="gray.9">
                  {chunks}
                </Text>
              ),
            })}
          </Text>
          <SegmentedControl
            size="xs"
            radius="md"
            className="shrink-0!"
            value={layout}
            onChange={(value) => setLayout(value as typeof layout)}
            aria-label={t("layout.label")}
            data={[
              {
                value: "grid",
                label: (
                  <Group gap={4} wrap="nowrap" title={t("layout.grid")}>
                    <SquaresFourIcon size={14} weight="bold" />
                    <span className="sr-only">{t("layout.grid")}</span>
                  </Group>
                ),
              },
              {
                value: "list",
                label: (
                  <Group gap={4} wrap="nowrap" title={t("layout.list")}>
                    <RowsIcon size={14} weight="bold" />
                    <span className="sr-only">{t("layout.list")}</span>
                  </Group>
                ),
              },
            ]}
          />
        </Group>
      )}

      {/* list */}
      {isLoading ? (
        <LoaderComponent />
      ) : isEmpty(filteredCourses) ? (
        <Paper
          withBorder
          bdrs={20}
          p={{ base: 28, sm: 40 }}
          className="border-dashed! border-gray-300! bg-gray-50/60!"
        >
          <Stack align="center" gap={14}>
            <Box className="flex! items-center! justify-center! w-14! h-14! rounded-2xl! bg-hongbao-red-50! text-hongbao-red-600! dark:text-night-red!">
              <ShoppingCartIcon size={26} />
            </Box>
            <Text ta={"center"} c="gray.7">
              {t(emptyByType[type])}
            </Text>
            {type === "all" ? (
              <Button
                component={Link}
                href={shopHref}
                color="hongbao-red"
                rightSection={<ArrowRightIcon size={15} />}
                className="w-full! sm:w-auto!"
              >
                {t("buy")}
              </Button>
            ) : (
              <Button
                variant="light"
                color="hongbao-red"
                size="sm"
                onClick={() => setType("all")}
              >
                {t("show_all")}
              </Button>
            )}
          </Stack>
        </Paper>
      ) : (
        <SimpleGrid
          cols={layout === "list" ? 1 : { base: 1, xs: 2, md: 3 }}
          spacing={12}
          verticalSpacing={layout === "list" ? 8 : 12}
          className={`transition-opacity! duration-200! ${isFetching ? "opacity-60!" : ""}`}
        >
          {filteredCourses.map((c) => (
            <CourseCard key={c?.id} data={c} layout={layout} />
          ))}
        </SimpleGrid>
      )}

      {totalPages > 1 && (
        <Group justify="center">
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
        </Group>
      )}
    </Stack>
  );
};

export default PageComponent;

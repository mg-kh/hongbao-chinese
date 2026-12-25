import BooleanChip from "@/components/BooleanChip/BooleanChip";
import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import CustomTable from "@/components/CustomTable/CustomTable";
import FilterBar from "@/components/FilterBar/FilterBar";
import { DASHBOARD } from "@/constants/DashboardRoutes";
import { formatBlogDate } from "@/utils/formatBlogDate";
import {
  ActionIcon,
  Badge,
  Box,
  Button,
  Group,
  Image,
  Loader,
  Select,
  Stack,
  Text,
} from "@mantine/core";
import { IconChevronRight, IconMovie, IconPlus } from "@tabler/icons-react";
import { TDashboardReel } from "@/app/[locale]/(dashboard)/dashboard/assets/reels/types/reel.type";
import ReelDrawer from "@/app/[locale]/(dashboard)/dashboard/assets/reels/components/ReelDrawer/ReelDrawer";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/assets/reels/components/ReelListPage/useContainer";

const ReelListPage = () => {
  const {
    reels,
    isLoading,
    isFetching,
    opened,
    openCreate,
    openDetail,
    categoryId,
    setCategoryId,
    reelCategoryDropdownData,
    isCategoriesLoading,
  } = useContainer();

  return (
    <>
      <Stack p={10}>
        <Group justify="space-between">
          <CustomBreadCrumb
            title="Reels"
            links={[
              { label: "Dashboard", href: DASHBOARD, isActive: true },
              { label: "Reels", href: "", isActive: false },
            ]}
          />
          <Button leftSection={<IconPlus />} onClick={openCreate}>
            Create New Reel
          </Button>
        </Group>

        <Box>
          <CustomTable<TDashboardReel>
            isLoading={isLoading}
            onTableRowClick={(d) => openDetail(d.id)}
            rows={reels}
            emptyLabel={
              categoryId ? "No reels in this category" : "No reels yet"
            }
            header={
              <FilterBar
                total={reels.length}
                noun={["reel", "reels"]}
                isLoading={isLoading}
                isFetching={isFetching}
                hasFilters={!!categoryId}
                onClear={() => setCategoryId(null)}
              >
                <Select
                  label="Category"
                  placeholder="All categories"
                  data={reelCategoryDropdownData}
                  value={categoryId}
                  onChange={setCategoryId}
                  clearable
                  searchable
                  nothingFoundMessage="No matching category"
                  rightSection={
                    isCategoriesLoading ? <Loader size="xs" /> : undefined
                  }
                />
              </FilterBar>
            }
            columns={[
              {
                id: "title",
                header: "Reel",
                columnClass: "min-w-[220px]! max-w-[360px]!",
                element: (v) => (
                  <Group gap={10} wrap="nowrap">
                    {v.coverImage ? (
                      <Image
                        src={v.coverImage}
                        alt=""
                        w={36}
                        h={48}
                        radius="sm"
                        fit="cover"
                      />
                    ) : (
                      <Box className="flex! h-12! w-9! shrink-0! items-center! justify-center! rounded-sm! bg-gray-100! text-gray-400!">
                        <IconMovie size={16} />
                      </Box>
                    )}
                    <Text size="sm" lineClamp={2}>
                      {v.title}
                    </Text>
                  </Group>
                ),
              },
              {
                id: "category",
                header: "Category",
                element: (v) => (
                  <Badge variant="light">{v.category.name}</Badge>
                ),
              },
              {
                id: "seasons",
                header: "Seasons",
                element: (v) => <>{v.seasonCount}</>,
              },
              {
                id: "episodes",
                header: "Episodes",
                element: (v) => <>{v.episodeCount}</>,
              },
              {
                id: "published",
                header: "Status",
                element: (v) => (
                  <BooleanChip
                    value={v.published}
                    trueLabel="Published"
                    falseLabel="Draft"
                  />
                ),
              },
              {
                id: "updatedAt",
                header: "Updated at",
                element: (v) => <>{formatBlogDate(v.updatedAt)}</>,
              },
              {
                id: "action",
                header: "Actions",
                headerClass: "text-right!",
                element: (v) => (
                  <Group justify="end">
                    <ActionIcon
                      aria-label="Manage seasons and episodes"
                      onClick={(e) => {
                        e.stopPropagation();
                        openDetail(v.id);
                      }}
                      variant="transparent"
                    >
                      <IconChevronRight />
                    </ActionIcon>
                  </Group>
                ),
              },
            ]}
          />
        </Box>
      </Stack>
      {opened && <ReelDrawer />}
    </>
  );
};

export default ReelListPage;

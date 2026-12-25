import BooleanChip from "@/components/BooleanChip/BooleanChip";
import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import LoaderComponent from "@/components/LoaderComponent/LoaderComponent";
import DeleteDialog from "@/components/Modals/DeleteDialog/DeleteDialog";
import { DASHBOARD, REEL_LIST } from "@/constants/DashboardRoutes";
import { formatBlogDate } from "@/utils/formatBlogDate";
import {
  Alert,
  Badge,
  Box,
  Button,
  Group,
  Image,
  Paper,
  Stack,
  Text,
} from "@mantine/core";
import {
  IconEyeOff,
  IconMovie,
  IconPencil,
  IconPlus,
} from "@tabler/icons-react";
import ReelDrawer from "@/app/[locale]/(dashboard)/dashboard/assets/reels/components/ReelDrawer/ReelDrawer";
import EpisodeModal from "@/app/[locale]/(dashboard)/dashboard/assets/reels/[reelId]/components/EpisodeModal/EpisodeModal";
import SeasonCard from "@/app/[locale]/(dashboard)/dashboard/assets/reels/[reelId]/components/SeasonCard/SeasonCard";
import SeasonModal from "@/app/[locale]/(dashboard)/dashboard/assets/reels/[reelId]/components/SeasonModal/SeasonModal";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/assets/reels/[reelId]/components/ReelDetailPage/useContainer";

const ReelDetailPage = () => {
  const {
    reelId,
    reel,
    seasons,
    isLoading,
    reelDrawerOpened,
    openEditReel,
    seasonModal,
    openAddSeason,
    openEditSeason,
    closeSeasonModal,
    nextSeasonNumber,
    episodeModal,
    openAddEpisode,
    openEditEpisode,
    closeEpisodeModal,
    nextEpisodeNumber,
    seasonToDelete,
    setSeasonToDelete,
    confirmDeleteSeason,
    isDeletingSeason,
    episodeCount,
    visibleEpisodeCount,
    publish,
    isPublishing,
  } = useContainer();

  if (isLoading) return <LoaderComponent />;
  if (!reel) {
    return (
      <Text p="xl" ta="center" c="dimmed">
        Reel not found.
      </Text>
    );
  }

  return (
    <>
      <Stack p={10}>
        <Group justify="space-between">
          <CustomBreadCrumb
            title={reel.title}
            links={[
              { label: "Dashboard", href: DASHBOARD, isActive: true },
              { label: "Reels", href: REEL_LIST, isActive: true },
              { label: reel.title, href: "", isActive: false },
            ]}
          />
          <Group gap={8}>
            <Button
              variant="default"
              leftSection={<IconPencil size={18} />}
              onClick={openEditReel}
            >
              Edit reel
            </Button>
            <Button leftSection={<IconPlus size={18} />} onClick={openAddSeason}>
              Add season
            </Button>
          </Group>
        </Group>

        {!reel.published ? (
          <Alert
            color="yellow"
            variant="light"
            icon={<IconEyeOff size={20} />}
            title="Draft: not on the reels page yet"
          >
            <Group justify="space-between" gap="sm">
              <Text size="sm">
                Learners can&apos;t see this reel until it is published.
                {visibleEpisodeCount === 0 &&
                  " Add at least one published episode too."}
              </Text>
              <Button
                size="xs"
                color="yellow"
                loading={isPublishing}
                onClick={publish}
              >
                Publish now
              </Button>
            </Group>
          </Alert>
        ) : (
          visibleEpisodeCount === 0 && (
            <Alert
              color="yellow"
              variant="light"
              icon={<IconEyeOff size={20} />}
              title="Published, but nothing to show"
            >
              <Text size="sm">
                The reels page only shows published episodes. Add an episode
                or turn on Published for one.
              </Text>
            </Alert>
          )
        )}

        <Paper withBorder radius="md" p="md">
          <Group align="flex-start" wrap="nowrap" gap="md">
            {reel.coverImage ? (
              <Image
                src={reel.coverImage}
                alt=""
                w={90}
                h={160}
                radius="md"
                fit="cover"
              />
            ) : (
              <Box className="flex! h-40! w-[90px]! shrink-0! items-center! justify-center! rounded-md! bg-gray-100! text-gray-400!">
                <IconMovie size={28} />
              </Box>
            )}
            <Stack gap={6} className="min-w-0!">
              <Group gap={8}>
                <Badge variant="light">{reel.category.name}</Badge>
                <BooleanChip
                  value={reel.published}
                  trueLabel="Published"
                  falseLabel="Draft"
                />
              </Group>
              <Text fw={700} size="lg">
                {reel.title}
              </Text>
              {reel.description && (
                <Text size="sm" c="dimmed" lineClamp={3}>
                  {reel.description}
                </Text>
              )}
              <Text size="xs" c="dimmed">
                {seasons.length} season{seasons.length === 1 ? "" : "s"} ·{" "}
                {episodeCount} episode{episodeCount === 1 ? "" : "s"}
                {reel.publishedAt &&
                  ` · Published ${formatBlogDate(reel.publishedAt)}`}
              </Text>
            </Stack>
          </Group>
        </Paper>

        {seasons.length === 0 ? (
          <Paper withBorder radius="md" p="xl">
            <Stack align="center" gap={8}>
              <Text fw={600}>No seasons yet</Text>
              <Text size="sm" c="dimmed" ta="center">
                Episodes live inside seasons. Add Season 1 to start uploading.
              </Text>
              <Button
                mt={4}
                leftSection={<IconPlus size={18} />}
                onClick={openAddSeason}
              >
                Add season
              </Button>
            </Stack>
          </Paper>
        ) : (
          seasons.map((season) => (
            <SeasonCard
              key={season.id}
              season={season}
              onEditSeason={() => openEditSeason(season)}
              onDeleteSeason={() => setSeasonToDelete(season)}
              onAddEpisode={() => openAddEpisode(season.id)}
              onEditEpisode={(ep) => openEditEpisode(season.id, ep)}
            />
          ))
        )}
      </Stack>

      {reelDrawerOpened && <ReelDrawer />}
      {seasonModal && (
        <SeasonModal
          reelId={reelId}
          season={seasonModal.season}
          nextNumber={nextSeasonNumber}
          onClose={closeSeasonModal}
        />
      )}
      {episodeModal && (
        <EpisodeModal
          seasons={seasons}
          seasonId={episodeModal.seasonId}
          episode={episodeModal.episode}
          nextNumber={nextEpisodeNumber}
          onClose={closeEpisodeModal}
        />
      )}
      <DeleteDialog
        opened={!!seasonToDelete}
        onClose={() => setSeasonToDelete(null)}
        title={`Delete Season ${seasonToDelete?.number ?? ""}`}
        description="This also deletes every episode in the season and its video files. This can't be undone."
        isLoading={isDeletingSeason}
        handleConfirm={confirmDeleteSeason}
      />
    </>
  );
};

export default ReelDetailPage;

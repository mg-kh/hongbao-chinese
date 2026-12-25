import BooleanChip from "@/components/BooleanChip/BooleanChip";
import { formatDuration } from "@/utils/formatDuration";
import { episodeThumbnail, isYouTubeUrl } from "@/utils/youtube";
import {
  ActionIcon,
  Box,
  Button,
  Group,
  Image,
  Paper,
  Stack,
  Table,
  Text,
  Tooltip,
} from "@mantine/core";
import {
  IconEye,
  IconPencil,
  IconPlayerPlay,
  IconPlus,
  IconTrash,
} from "@tabler/icons-react";
import {
  TReelEpisode,
  TReelSeason,
} from "@/app/[locale]/(dashboard)/dashboard/assets/reels/types/reel.type";

interface Props {
  season: TReelSeason;
  onEditSeason: () => void;
  onDeleteSeason: () => void;
  onAddEpisode: () => void;
  onEditEpisode: (episode: TReelEpisode) => void;
}

const SeasonCard: React.FC<Props> = ({
  season,
  onEditSeason,
  onDeleteSeason,
  onAddEpisode,
  onEditEpisode,
}) => {
  return (
    <Paper withBorder radius="md" p="md">
      <Group justify="space-between" mb="sm">
        <Box>
          <Text fw={700}>
            Season {season.number}
            {season.title && (
              <Text span fw={500} c="dimmed">
                {" "}
                · {season.title}
              </Text>
            )}
          </Text>
          <Text size="xs" c="dimmed">
            {season.episodes.length} episode
            {season.episodes.length === 1 ? "" : "s"}
          </Text>
        </Box>
        <Group gap={6}>
          <Button
            size="xs"
            variant="light"
            leftSection={<IconPlus size={14} />}
            onClick={onAddEpisode}
          >
            Add episode
          </Button>
          <Tooltip label="Edit season">
            <ActionIcon variant="subtle" onClick={onEditSeason}>
              <IconPencil size={18} />
            </ActionIcon>
          </Tooltip>
          <Tooltip label="Delete season and its episodes">
            <ActionIcon variant="subtle" color="red" onClick={onDeleteSeason}>
              <IconTrash size={18} />
            </ActionIcon>
          </Tooltip>
        </Group>
      </Group>

      {season.episodes.length === 0 ? (
        <Text size="sm" c="dimmed" ta="center" py="md">
          No episodes yet. Add the first one.
        </Text>
      ) : (
        <Table.ScrollContainer minWidth={560}>
          <Table highlightOnHover verticalSpacing={6}>
            <Table.Thead>
              <Table.Tr>
                <Table.Th w={50}>#</Table.Th>
                <Table.Th>Episode</Table.Th>
                <Table.Th>Length</Table.Th>
                <Table.Th>Views</Table.Th>
                <Table.Th>Status</Table.Th>
                <Table.Th />
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {season.episodes.map((ep) => (
                <Table.Tr
                  key={ep.id}
                  onClick={() => onEditEpisode(ep)}
                  className="cursor-pointer!"
                >
                  <Table.Td>{ep.number}</Table.Td>
                  <Table.Td>
                    <Group gap={10} wrap="nowrap">
                      {episodeThumbnail(ep) ? (
                        <Image
                          src={episodeThumbnail(ep)}
                          alt=""
                          w={30}
                          h={40}
                          radius="sm"
                          fit="cover"
                        />
                      ) : (
                        <Box className="flex! h-10! w-[30px]! shrink-0! items-center! justify-center! rounded-sm! bg-gray-900! text-white!">
                          <IconPlayerPlay size={14} />
                        </Box>
                      )}
                      <Stack gap={0} className="min-w-0!">
                        <Text size="sm" lineClamp={1}>
                          {ep.title}
                        </Text>
                        {isYouTubeUrl(ep.videoUrl) && (
                          <Text size="xs" c="red.7" fw={600}>
                            YouTube
                          </Text>
                        )}
                        {ep.description && (
                          <Text size="xs" c="dimmed" lineClamp={1}>
                            {ep.description}
                          </Text>
                        )}
                      </Stack>
                    </Group>
                  </Table.Td>
                  <Table.Td>{formatDuration(ep.duration) ?? "-"}</Table.Td>
                  <Table.Td>
                    <Group gap={4} wrap="nowrap">
                      <IconEye size={14} className="text-gray-400!" />
                      {ep.viewCount.toLocaleString()}
                    </Group>
                  </Table.Td>
                  <Table.Td>
                    <BooleanChip
                      value={ep.published}
                      trueLabel="Published"
                      falseLabel="Hidden"
                    />
                  </Table.Td>
                  <Table.Td>
                    <Group justify="end">
                      <ActionIcon variant="transparent" aria-label="Edit episode">
                        <IconPencil size={18} />
                      </ActionIcon>
                    </Group>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      )}
    </Paper>
  );
};

export default SeasonCard;

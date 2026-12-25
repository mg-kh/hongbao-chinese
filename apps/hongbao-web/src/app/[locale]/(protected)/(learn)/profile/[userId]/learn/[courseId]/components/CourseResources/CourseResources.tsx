import {
  Box,
  Group,
  SimpleGrid,
  Stack,
  Text,
  UnstyledButton,
} from "@mantine/core";
import {
  ArrowSquareOutIcon,
  FileArchiveIcon,
  FileAudioIcon,
  FileDocIcon,
  FileIcon,
  FileImageIcon,
  FilePdfIcon,
  FilePptIcon,
  FileXlsIcon,
  FolderOpenIcon,
  type Icon,
} from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { TCourseResource } from "@/hooks/global-data-fetching/useCourseDetail";

const ICON_BY_EXT: Record<string, Icon> = {
  pdf: FilePdfIcon,
  doc: FileDocIcon,
  docx: FileDocIcon,
  txt: FileDocIcon,
  ppt: FilePptIcon,
  pptx: FilePptIcon,
  xls: FileXlsIcon,
  xlsx: FileXlsIcon,
  csv: FileXlsIcon,
  zip: FileArchiveIcon,
  png: FileImageIcon,
  jpg: FileImageIcon,
  jpeg: FileImageIcon,
  webp: FileImageIcon,
  mp3: FileAudioIcon,
  m4a: FileAudioIcon,
  wav: FileAudioIcon,
};

const extOf = (resource: TCourseResource) =>
  (resource.fileName || resource.fileUrl).split(".").pop()?.toLowerCase() ?? "";

interface Props {
  resources?: TCourseResource[];
}

/** Downloadable files the teacher attached to the course. */
const CourseResources: React.FC<Props> = ({ resources }) => {
  const t = useTranslations("Learn.CoursePage");

  if (!resources?.length) {
    return (
      <Stack align="center" gap={8} py={40} className="text-center!">
        <FolderOpenIcon size={36} className="text-gray-400!" />
        <Text size="sm" c="dimmed">
          {t("resources_empty")}
        </Text>
      </Stack>
    );
  }

  return (
    <SimpleGrid cols={{ base: 1, sm: 2 }} spacing={10}>
      {resources.map((resource) => {
        const ext = extOf(resource);
        const FileTypeIcon = ICON_BY_EXT[ext] ?? FileIcon;
        return (
          <UnstyledButton
            key={resource.id}
            component="a"
            href={resource.fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${t("open_resource")}: ${resource.title}`}
            className="group! rounded-xl! bg-surface! p-3! ring-1! ring-gray-200! transition-colors! duration-200! hover:bg-gray-50! dark:ring-gray-700!"
          >
            <Group wrap="nowrap" gap={12}>
              <Box className="flex! h-10! w-10! shrink-0! items-center! justify-center! rounded-lg! bg-hongbao-red-50! text-hongbao-red-600! dark:bg-white/5! dark:text-night-red!">
                <FileTypeIcon size={22} weight="duotone" />
              </Box>
              <Stack gap={0} className="min-w-0! flex-1!">
                <Text size="sm" fw={600} lineClamp={1}>
                  {resource.title}
                </Text>
                {ext && (
                  <Text size="xs" c="dimmed" tt="uppercase">
                    {ext}
                  </Text>
                )}
              </Stack>
              <ArrowSquareOutIcon
                size={18}
                className="shrink-0! text-gray-400! transition-colors! duration-200! group-hover:text-gray-600!"
              />
            </Group>
          </UnstyledButton>
        );
      })}
    </SimpleGrid>
  );
};

export default CourseResources;

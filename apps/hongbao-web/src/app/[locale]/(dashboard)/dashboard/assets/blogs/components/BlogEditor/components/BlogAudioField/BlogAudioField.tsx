import { Box, Group, Loader, Stack, Text, UnstyledButton } from "@mantine/core";
import { Dropzone } from "@mantine/dropzone";
import { IconMusic, IconUpload, IconX } from "@tabler/icons-react";
import { UseFormReturn } from "react-hook-form";
import { BlogFormField } from "@/app/[locale]/(dashboard)/dashboard/assets/blogs/components/BlogEditor/blog-editor-schema";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/assets/blogs/components/BlogEditor/components/BlogAudioField/useContainer";

const MAX_AUDIO_MB = 50;
const ACCEPTED_AUDIO = [
  "audio/mpeg",
  "audio/mp3",
  "audio/mp4",
  "audio/x-m4a",
  "audio/wav",
  "audio/x-wav",
  "audio/ogg",
  "audio/webm",
];

interface Props {
  form: UseFormReturn<BlogFormField>;
}

/** Optional listening audio for the post, uploaded to R2. */
const BlogAudioField: React.FC<Props> = ({ form }) => {
  const {
    audioUrl,
    uploadedFile,
    isUploading,
    isDeleting,
    handleDrop,
    handleRemove,
  } = useContainer({ form });

  return (
    <Stack gap={6}>
      <Box>
        <Text size="sm" fw={500}>
          Audio (optional)
        </Text>
        <Text size="xs" c="dimmed">
          Listeners can play it at the top of the article.
        </Text>
      </Box>

      {audioUrl ? (
        <Stack gap={8}>
          <Group
            wrap="nowrap"
            gap={12}
            p={10}
            className="rounded-xl! ring-1! ring-gray-200!"
          >
            <Box className="flex! h-9! w-9! shrink-0! items-center! justify-center! rounded-lg! bg-gray-100! text-gray-500!">
              <IconMusic size={18} />
            </Box>
            <Stack gap={0} className="min-w-0! flex-1!">
              <Text size="sm" fw={600} lineClamp={1}>
                {uploadedFile?.name ?? audioUrl.split("/").pop()}
              </Text>
              {uploadedFile && (
                <Text size="xs" c="dimmed">
                  {(uploadedFile.size / 1024 ** 2).toFixed(1)} MB
                </Text>
              )}
            </Stack>
            <UnstyledButton
              onClick={handleRemove}
              disabled={isDeleting}
              aria-label="Remove audio"
              className="flex! h-8! w-8! shrink-0! items-center! justify-center! rounded-full! text-gray-400! transition-colors! duration-200! hover:bg-gray-100! hover:text-gray-600!"
            >
              {isDeleting ? <Loader size={14} /> : <IconX size={16} />}
            </UnstyledButton>
          </Group>
          <audio controls preload="none" src={audioUrl} className="w-full" />
        </Stack>
      ) : (
        <Dropzone
          onDrop={handleDrop}
          loading={isUploading}
          onReject={() => {}}
          maxSize={MAX_AUDIO_MB * 1024 ** 2}
          accept={ACCEPTED_AUDIO}
          multiple={false}
          radius={10}
          className="border! border-dashed! border-gray-300! bg-gray-50! transition-colors! duration-200! hover:bg-gray-100!"
        >
          <Stack
            align="center"
            justify="center"
            gap={6}
            mih={100}
            p={16}
            style={{ pointerEvents: "none" }}
            className="text-center!"
          >
            <IconUpload size={22} className="text-gray-400!" />
            <Text size="sm" fw={600}>
              Drag audio here or click to upload
            </Text>
            <Text size="xs" c="dimmed">
              MP3, M4A, WAV or OGG, up to {MAX_AUDIO_MB} MB
            </Text>
          </Stack>
        </Dropzone>
      )}
    </Stack>
  );
};

export default BlogAudioField;

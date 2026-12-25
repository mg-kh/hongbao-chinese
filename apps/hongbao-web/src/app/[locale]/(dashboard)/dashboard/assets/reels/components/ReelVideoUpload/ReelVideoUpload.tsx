import {
  Box,
  Group,
  Loader,
  Stack,
  Text,
  TextInput,
  UnstyledButton,
} from "@mantine/core";
import { Dropzone } from "@mantine/dropzone";
import { MediaPlayer, MediaProvider } from "@vidstack/react";
import {
  DefaultVideoLayout,
  defaultLayoutIcons,
} from "@vidstack/react/player/layouts/default";
import { playableVideoSrc } from "@/utils/youtube";
import { IconLink, IconUpload, IconX } from "@tabler/icons-react";
import { Control, FieldValues, Path } from "react-hook-form";
import { showErrorNoti } from "@/utils/notifications-helper";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/assets/reels/components/ReelVideoUpload/useContainer";

const MAX_VIDEO_MB = 100;
const ACCEPTED_VIDEO = ["video/mp4", "video/webm", "video/quicktime"];

interface Props<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  /** Called with the clip's length in seconds once it is known. */
  onDuration?: (seconds: number) => void;
}

/** One episode video: uploaded to R2, a YouTube link, or a direct MP4/WebM link. */
const ReelVideoUpload = <T extends FieldValues>({
  control,
  name,
  onDuration,
}: Props<T>) => {
  const {
    videoUrl,
    uploaded,
    error,
    isUploading,
    isDeleting,
    handleDrop,
    handleRemove,
    handleLinkChange,
    handleDurationChange,
    isYouTube,
  } = useContainer({ control, name, onDuration });

  if (videoUrl) {
    return (
      <Group align="flex-start" wrap="nowrap" gap={12}>
        <Box className="relative! shrink-0!">
          <MediaPlayer
            src={playableVideoSrc(videoUrl)}
            viewType="video"
            playsInline
            preload="metadata"
            onDurationChange={handleDurationChange}
            className="h-[240px]! w-[135px]! aspect-auto! overflow-hidden! rounded-lg! bg-black! [&_video]:h-full! [&_video]:object-cover!"
          >
            <MediaProvider />
            <DefaultVideoLayout icons={defaultLayoutIcons} smallLayoutWhen />
          </MediaPlayer>
          <UnstyledButton
            onClick={handleRemove}
            disabled={isDeleting}
            aria-label="Remove video"
            className="absolute! -right-2! -top-2! flex! h-7! w-7! items-center! justify-center! rounded-full! bg-surface! text-gray-500! shadow! hover:text-gray-700!"
          >
            {isDeleting ? <Loader size={12} /> : <IconX size={14} />}
          </UnstyledButton>
        </Box>
        <Stack gap={2} className="min-w-0!">
          <Text size="sm" fw={600} lineClamp={2} className="break-all!">
            {uploaded?.name ?? videoUrl.split("/").pop()}
          </Text>
          {uploaded && (
            <Text size="xs" c="dimmed">
              {(uploaded.size / 1024 ** 2).toFixed(1)} MB
            </Text>
          )}
          {isYouTube && (
            <Text size="xs" c="dimmed">
              YouTube video. Plays from YouTube; make sure embedding is
              allowed on it.
            </Text>
          )}
        </Stack>
      </Group>
    );
  }

  return (
    <Stack gap={8}>
      <Dropzone
        onDrop={handleDrop}
        loading={isUploading}
        onReject={() =>
          showErrorNoti(`Use an MP4, WebM or MOV file under ${MAX_VIDEO_MB} MB`)
        }
        maxSize={MAX_VIDEO_MB * 1024 ** 2}
        accept={ACCEPTED_VIDEO}
        multiple={false}
        radius={10}
        className="border! border-dashed! border-gray-300! bg-gray-50! transition-colors! duration-200! hover:bg-gray-100!"
      >
        <Stack
          align="center"
          justify="center"
          gap={6}
          mih={120}
          p={16}
          style={{ pointerEvents: "none" }}
          className="text-center!"
        >
          <IconUpload size={22} className="text-gray-400!" />
          <Text size="sm" fw={600}>
            Drag a video here or click to upload
          </Text>
          <Text size="xs" c="dimmed">
            Vertical (9:16) MP4, WebM or MOV, up to {MAX_VIDEO_MB} MB
          </Text>
        </Stack>
      </Dropzone>
      <TextInput
        placeholder="…or paste a YouTube link (watch, youtu.be or Shorts) or a direct .mp4 link"
        leftSection={<IconLink size={16} />}
        onBlur={(e) => handleLinkChange(e.currentTarget.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            handleLinkChange(e.currentTarget.value);
          }
        }}
        error={error}
      />
    </Stack>
  );
};

export default ReelVideoUpload;

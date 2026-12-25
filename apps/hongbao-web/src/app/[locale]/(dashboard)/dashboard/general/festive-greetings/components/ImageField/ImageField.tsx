import { Box, Image, Loader, Stack, Text, UnstyledButton } from "@mantine/core";
import { showErrorNoti } from "@/utils/notifications-helper";
import { Dropzone, IMAGE_MIME_TYPE } from "@mantine/dropzone";
import { IconUpload, IconX } from "@tabler/icons-react";
import { UseFormReturn } from "react-hook-form";
import { TFestiveGreetingFormField } from "@/app/[locale]/(dashboard)/dashboard/general/festive-greetings/components/EditDrawer/schema";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/general/festive-greetings/components/ImageField/useContainer";

const MAX_IMAGE_MB = 5;

interface Props {
  form: UseFormReturn<TFestiveGreetingFormField>;
}

/** Optional greeting graphic, uploaded to R2. */
const ImageField: React.FC<Props> = ({ form }) => {
  const { imageUrl, isUploading, isDeleting, handleDrop, handleRemove } =
    useContainer({ form });

  return (
    <Stack gap={6}>
      <Box>
        <Text size="sm" fw={500}>
          Graphic (optional)
        </Text>
        <Text size="xs" c="dimmed">
          Shown beside the greeting, e.g. lanterns or the zodiac animal.
          Transparent PNG works best.
        </Text>
      </Box>

      {imageUrl ? (
        <Box className="relative! w-fit!">
          <Image
            src={imageUrl}
            alt="Custom graphic"
            w={172}
            radius="md"
            className="ring-1! ring-gray-200!"
          />
          <UnstyledButton
            onClick={handleRemove}
            disabled={isDeleting}
            aria-label="Remove image"
            className="absolute! -right-2! -top-2! flex! h-7! w-7! items-center! justify-center! rounded-full! bg-surface! text-gray-500! shadow! hover:text-gray-700!"
          >
            {isDeleting ? <Loader size={12} /> : <IconX size={14} />}
          </UnstyledButton>
        </Box>
      ) : (
        <Dropzone
          onDrop={handleDrop}
          loading={isUploading}
          onReject={() =>
            showErrorNoti(`Image must be under ${MAX_IMAGE_MB} MB`)
          }
          maxSize={MAX_IMAGE_MB * 1024 ** 2}
          accept={IMAGE_MIME_TYPE}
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
              Drag image here or click to upload
            </Text>
            <Text size="xs" c="dimmed">
              PNG, JPG or WEBP, up to {MAX_IMAGE_MB} MB
            </Text>
          </Stack>
        </Dropzone>
      )}
    </Stack>
  );
};

export default ImageField;

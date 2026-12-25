import { Box, Image, Loader, Stack, Text, UnstyledButton } from "@mantine/core";
import { Dropzone, IMAGE_MIME_TYPE } from "@mantine/dropzone";
import { showErrorNoti } from "@/utils/notifications-helper";
import { IconUpload, IconX } from "@tabler/icons-react";
import { Control, FieldValues, Path } from "react-hook-form";
import useContainer from "@/components/Inputs/CustomImageUpload/useContainer";

interface Props<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label?: string;
  description?: string;
  /** Preview width in px. */
  previewWidth?: number;
  maxSizeMb?: number;
}

/** Single image uploaded to R2; the form field holds its public URL or null. */
const CustomImageUpload = <T extends FieldValues>({
  control,
  name,
  label,
  description,
  previewWidth = 240,
  maxSizeMb = 5,
}: Props<T>) => {
  const { imageUrl, isUploading, isDeleting, handleDrop, handleRemove } =
    useContainer({ control, name });

  return (
    <Stack gap={6}>
      {(label || description) && (
        <Box>
          {label && (
            <Text size="sm" fw={500}>
              {label}
            </Text>
          )}
          {description && (
            <Text size="xs" c="dimmed">
              {description}
            </Text>
          )}
        </Box>
      )}

      {imageUrl ? (
        <Box className="relative! w-fit!">
          <Image
            src={imageUrl}
            alt={label || "Uploaded image"}
            w={previewWidth}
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
          onReject={() => showErrorNoti(`Image must be under ${maxSizeMb} MB`)}
          maxSize={maxSizeMb * 1024 ** 2}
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
              PNG, JPG or WEBP, up to {maxSizeMb} MB
            </Text>
          </Stack>
        </Dropzone>
      )}
    </Stack>
  );
};

export default CustomImageUpload;

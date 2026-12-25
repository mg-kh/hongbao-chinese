import CustomTextInput from "@/components/Inputs/CustomTextInput/CustomTextInput";
import {
  ActionIcon,
  Anchor,
  Box,
  Group,
  Loader,
  Stack,
  Text,
  UnstyledButton,
} from "@mantine/core";
import { Dropzone } from "@mantine/dropzone";
import { IconFile, IconTrash, IconUpload, IconX } from "@tabler/icons-react";
import { UseFormReturn } from "react-hook-form";
import { showErrorNoti } from "@/utils/notifications-helper";
import { CourseFormField } from "@/app/[locale]/(dashboard)/dashboard/assets/courses/components/EditDrawer/course-form-schema";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/assets/courses/components/EditDrawer/components/ResourceItem/useContainer";

const MAX_RESOURCE_MB = 25;
// Keep in sync with ALLOWED_RESOURCE_MIME_TYPES in the API's r2.service.ts.
const ACCEPTED_RESOURCE_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/plain",
  "text/csv",
  "application/zip",
  "application/x-zip-compressed",
  "image/png",
  "image/jpeg",
  "image/webp",
  "audio/mpeg",
  "audio/mp4",
  "audio/x-m4a",
  "audio/wav",
];

interface Props {
  form: UseFormReturn<CourseFormField>;
  index: number;
  onRemove: (index: number) => void;
}

/** One course resource: a title plus a single file uploaded to R2. */
const ResourceItem: React.FC<Props> = ({ form, index, onRemove }) => {
  const {
    fileUrl,
    fileName,
    uploadedSize,
    isUploading,
    isDeleting,
    handleDrop,
    handleRemoveFile,
    handleRemoveRow,
  } = useContainer({ form, index, onRemove });
  const fileError = form.formState.errors.resources?.[index]?.fileUrl?.message;

  return (
    <Stack gap={8} p={12} className="rounded-xl! ring-1! ring-gray-200!">
      <Group gap={10} wrap="nowrap" align="flex-start">
        <CustomTextInput
          control={form.control}
          name={`resources.${index}.title`}
          placeholder="Resource title"
          className="flex-1!"
        />
        <ActionIcon
          onClick={handleRemoveRow}
          loading={isDeleting}
          disabled={isUploading}
          variant="transparent"
          color="red"
          mt={4}
          aria-label="Remove resource"
        >
          <IconTrash />
        </ActionIcon>
      </Group>

      {fileUrl ? (
        <Group
          wrap="nowrap"
          gap={12}
          p={10}
          className="rounded-lg! bg-gray-50!"
        >
          <Box className="flex! h-9! w-9! shrink-0! items-center! justify-center! rounded-lg! bg-gray-100! text-gray-500!">
            <IconFile size={18} />
          </Box>
          <Stack gap={0} className="min-w-0! flex-1!">
            <Anchor
              href={fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              size="sm"
              fw={600}
              lineClamp={1}
            >
              {fileName || fileUrl.split("/").pop()}
            </Anchor>
            {uploadedSize !== null && (
              <Text size="xs" c="dimmed">
                {(uploadedSize / 1024 ** 2).toFixed(1)} MB
              </Text>
            )}
          </Stack>
          <UnstyledButton
            onClick={handleRemoveFile}
            disabled={isDeleting}
            aria-label="Remove file"
            className="flex! h-8! w-8! shrink-0! items-center! justify-center! rounded-full! text-gray-400! transition-colors! duration-200! hover:bg-gray-100! hover:text-gray-600!"
          >
            {isDeleting ? <Loader size={14} /> : <IconX size={16} />}
          </UnstyledButton>
        </Group>
      ) : (
        <Box>
          <Dropzone
            onDrop={handleDrop}
            loading={isUploading}
            onReject={() =>
              showErrorNoti(
                `Use a supported file type under ${MAX_RESOURCE_MB} MB`,
              )
            }
            maxSize={MAX_RESOURCE_MB * 1024 ** 2}
            accept={ACCEPTED_RESOURCE_TYPES}
            multiple={false}
            radius={10}
            className="border! border-dashed! border-gray-300! bg-gray-50! transition-colors! duration-200! hover:bg-gray-100!"
          >
            <Stack
              align="center"
              justify="center"
              gap={4}
              mih={80}
              p={12}
              style={{ pointerEvents: "none" }}
              className="text-center!"
            >
              <IconUpload size={20} className="text-gray-400!" />
              <Text size="sm" fw={600}>
                Drag a file here or click to upload
              </Text>
              <Text size="xs" c="dimmed">
                PDF, Word, PowerPoint, Excel, ZIP, image or audio, up to{" "}
                {MAX_RESOURCE_MB} MB
              </Text>
            </Stack>
          </Dropzone>
          {fileError && (
            <Text size="xs" c="red" mt={4}>
              {fileError}
            </Text>
          )}
        </Box>
      )}
    </Stack>
  );
};

export default ResourceItem;

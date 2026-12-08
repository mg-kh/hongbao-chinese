import { Box, Stack, Text, TextInput } from "@mantine/core";
import { firstImageUrl } from "@repo/shared";
import Image from "next/image";
import { useMemo } from "react";
import { Control, useWatch } from "react-hook-form";
import { BlogFormField } from "@/app/[locale]/(dashboard)/dashboard/assets/blogs/components/BlogEditor/blog-editor-schema";

interface Props {
  control: Control<BlogFormField>;
}

/**
 * Read-only preview of `Blog.coverImage`: the first uploaded image in the
 * body, worked out with the same `firstImageUrl` the API uses on save.
 * Watches `content` here (not in the editor) so typing in the body only
 * re-renders this preview, not the whole form.
 */
const CoverImagePreview: React.FC<Props> = ({ control }) => {
  const content = useWatch({ control, name: "content" });
  const url = useMemo(() => firstImageUrl(content ?? ""), [content]);

  return (
    <Stack gap={6}>
      <TextInput
        label="Cover image (auto)"
        description="First uploaded image in the body. Shown on preview cards."
        value={url ?? ""}
        placeholder="No uploaded image in the body yet"
        readOnly
        variant="filled"
        styles={{ input: { cursor: "default" } }}
      />
      {url ? (
        <Box className="relative! aspect-video! w-full! overflow-hidden! rounded-md! bg-gray-100!">
          <Image
            src={url}
            alt="Cover image preview"
            fill
            unoptimized
            sizes="340px"
            className="object-cover!"
          />
        </Box>
      ) : (
        <Text size="xs" c="dimmed">
          Preview cards will use the category colour instead.
        </Text>
      )}
    </Stack>
  );
};

export default CoverImagePreview;

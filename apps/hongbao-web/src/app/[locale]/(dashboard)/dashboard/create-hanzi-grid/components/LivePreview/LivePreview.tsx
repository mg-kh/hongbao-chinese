"use client";

import { Box, Button, Center, Group, Loader, Stack, Text } from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import { notifications } from "@mantine/notifications";
import {
  IconDownload,
  IconFileText,
  IconLayoutSidebarRightCollapse,
} from "@tabler/icons-react";
import { useMemo, useState } from "react";
import { useWatch } from "react-hook-form";
import type { PdfDocumentProps } from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/components/LivePreview/components/PdfDocument/PdfDocument";
import PdfFrame from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/components/LivePreview/components/PdfFrame/PdfFrame";
import usePdfUrl from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/hooks/usePdfUrl";
import usePreviewSnapshot from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/hooks/usePreviewSnapshot";
import { FormField } from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/schemas/CreateHanziGridSchema";
import { renderPdf } from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/utils/renderPdf";

// Re-laying out the whole PDF is expensive: wait for a pause in typing.
const PREVIEW_DEBOUNCE_MS = 500;

interface Props {
  onHide: () => void;
}

const LivePreview = ({ onHide }: Props) => {
  // useWatch scopes re-renders to this component; the form itself stays still.
  const values = useWatch<FormField>() as FormField;
  const [debounced] = useDebouncedValue(values, PREVIEW_DEBOUNCE_MS);
  // useWatch hands out a new object on every change; only re-render the PDF
  // when the content really differs (e.g. not after typing and undoing).
  const debouncedKey = JSON.stringify(debounced ?? null);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- keyed on content
  const stableValues = useMemo(() => debounced, [debouncedKey]);
  const { snapshot, loading } = usePreviewSnapshot(stableValues);
  const [downloading, setDownloading] = useState(false);

  const isEmpty = !snapshot?.values.pages?.length;
  // Plain data (not an element) so it can be posted to the PDF worker.
  const pdfProps = useMemo<PdfDocumentProps | null>(
    () =>
      snapshot && !isEmpty
        ? {
            website_name: snapshot.values.website_name,
            website_type: snapshot.values.website_type,
            hidePinyin: !!snapshot.values.hide_pinyin,
            pages: snapshot.values.pages ?? [],
            strokeMap: snapshot.strokeMap,
          }
        : null,
    [snapshot, isEmpty],
  );
  const { url, blob: renderedBlob, rendering, error } = usePdfUrl(pdfProps);
  const [shownUrl, setShownUrl] = useState<string | null>(null);
  const isStale =
    loading ||
    rendering ||
    JSON.stringify(values ?? null) !== debouncedKey ||
    (!!url && url !== shownUrl);

  const handleDownload = async () => {
    if (!pdfProps) return;
    setDownloading(true);
    try {
      // Reuse the preview's PDF when it is up to date; otherwise render now.
      const blob = renderedBlob ?? (await renderPdf(pdfProps));
      const url = URL.createObjectURL(blob);
      const a = window.document.createElement("a");
      a.href = url;
      a.download = `${snapshot?.values.website_name || "hanzi"}-grid.pdf`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      console.error(e);
      notifications.show({
        color: "red",
        title: "Download failed",
        message: "Could not generate the PDF. Please try again.",
      });
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Stack gap={0} h="100%" bg="dark.7">
      <Group justify="space-between" px="md" py="xs">
        <Group gap="xs">
          <Text size="sm" fw={600} c="gray.2">
            Live preview
          </Text>
          {isStale && <Loader size={14} color="gray.4" />}
        </Group>
        <Group gap="xs">
          <Button
            size="xs"
            leftSection={<IconDownload size={16} />}
            onClick={handleDownload}
            loading={downloading}
            disabled={isEmpty}
          >
            Download PDF
          </Button>
          <Button
            size="xs"
            variant="outline"
            color="gray.4"
            c="gray.2"
            leftSection={<IconLayoutSidebarRightCollapse size={16} />}
            onClick={onHide}
          >
            Hide preview
          </Button>
        </Group>
      </Group>
      <Box flex={1} mih={0} className="relative">
        {/* The frame stays mounted so its blob URLs live and die with it. */}
        {url && <PdfFrame url={url} onReady={() => setShownUrl(url)} />}
        {snapshot && isEmpty ? (
          <Center className="absolute inset-0 z-[2] bg-[var(--mantine-color-dark-7)]">
            <Stack align="center" gap={4}>
              <IconFileText size={40} color="var(--mantine-color-gray-5)" />
              <Text c="gray.4" size="sm">
                Add a page to see the worksheet preview.
              </Text>
            </Stack>
          </Center>
        ) : (
          // Shown until the first PDF paints; later updates swap in place.
          !shownUrl && (
            <Center className="absolute inset-0 z-[2]">
              {error ? (
                <Text c="red.4" size="sm">
                  Could not render the preview.
                </Text>
              ) : (
                <Loader color="gray.4" />
              )}
            </Center>
          )
        )}
      </Box>
    </Stack>
  );
};

export default LivePreview;

"use client";

import { Group, Loader, Text } from "@mantine/core";
import { useDebouncedCallback } from "@mantine/hooks";
import { IconAlertTriangle, IconCloudCheck } from "@tabler/icons-react";
import { useEffect, useState } from "react";
import { useFormContext } from "react-hook-form";
import { setData } from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/hooks/useDb";
import { FormField } from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/schemas/CreateHanziGridSchema";

type Status = "idle" | "saving" | "saved" | "error";

/**
 * Persists the draft to IndexedDB shortly after the user stops typing.
 * Subscribes to the form outside React's render cycle, so typing only
 * re-renders this small indicator, not the whole page.
 */
const AutosaveIndicator = ({ enabled }: { enabled: boolean }) => {
  const { subscribe, getValues } = useFormContext<FormField>();
  const [status, setStatus] = useState<Status>("idle");

  const save = useDebouncedCallback(
    async () => {
      try {
        await setData(getValues());
        setStatus("saved");
      } catch (e) {
        console.error(e);
        setStatus("error");
      }
    },
    { delay: 800, flushOnUnmount: true },
  );

  useEffect(() => {
    // Never save before the stored draft is restored, or it would be overwritten.
    if (!enabled) return;
    return subscribe({
      formState: { values: true },
      callback: () => {
        setStatus("saving");
        save();
      },
    });
  }, [enabled, subscribe, save]);

  if (status === "idle") {
    return (
      <Text size="xs" c="dimmed">
        Changes save automatically
      </Text>
    );
  }
  if (status === "saving") {
    return (
      <Group gap={6}>
        <Loader size={12} />
        <Text size="xs" c="dimmed">
          Saving…
        </Text>
      </Group>
    );
  }
  if (status === "error") {
    return (
      <Group gap={4}>
        <IconAlertTriangle size={14} color="var(--mantine-color-red-6)" />
        <Text size="xs" c="red">
          Could not save draft
        </Text>
      </Group>
    );
  }
  return (
    <Group gap={4}>
      <IconCloudCheck size={14} color="var(--mantine-color-green-6)" />
      <Text size="xs" c="dimmed">
        Draft saved on this device
      </Text>
    </Group>
  );
};

export default AutosaveIndicator;

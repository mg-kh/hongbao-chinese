"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useLocalStorage } from "@mantine/hooks";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { getData } from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/hooks/useDb";
import {
  CreateHanziGridSchema,
  emptyPage,
  FormField,
  normalizePos,
} from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/schemas/CreateHanziGridSchema";

const useContainer = () => {
  const [isRestored, setIsRestored] = useState(false);
  // Remembered across visits; hiding also stops PDF re-rendering while typing.
  const [showPreview, setShowPreview] = useLocalStorage({
    key: "hanzi-grid-show-preview",
    defaultValue: true,
  });
  const togglePreview = () => setShowPreview((v) => !v);
  const form = useForm<FormField>({
    // Validate on blur first, then live once a field has been touched:
    // avoids flashing "required" errors on a freshly added empty row.
    mode: "onTouched",
    resolver: zodResolver(CreateHanziGridSchema),
    defaultValues: {
      website_name: "Hong Bao",
      website_type: "Chinese Online Class",
      hide_pinyin: false,
      pages: [emptyPage()],
    },
  });
  const { reset } = form;

  useEffect(() => {
    let cancelled = false;
    getData()
      .then((d) => {
        if (!cancelled && d) {
          // Older drafts may have several pages: merge them into one list.
          const rows = (d.pages ?? [])
            .flatMap((p) => p?.rows ?? [])
            .map((r) => ({ ...r, pos: normalizePos(r.pos) }));
          reset({
            ...d,
            // Older drafts predate hide_pinyin.
            hide_pinyin: d.hide_pinyin ?? false,
            pages: [rows.length ? { rows } : emptyPage()],
          });
        }
      })
      .catch((e) => console.warn("Could not restore hanzi grid draft", e))
      .finally(() => {
        if (!cancelled) setIsRestored(true);
      });
    return () => {
      cancelled = true;
    };
  }, [reset]);

  return { form, isRestored, showPreview, togglePreview };
};

export default useContainer;

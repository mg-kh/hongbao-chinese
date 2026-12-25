"use client";

import { FileRejection } from "@mantine/dropzone";
import { useEffect, useMemo, useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { CheckoutFormFields } from "@/app/[locale]/shop/checkout/components/CheckoutSteps/schema/checkout.schema";

type Preview = { file: File; url: string };
type RejectReason = "screenshot_too_large" | "screenshot_invalid_type";

const useContainer = () => {
  const form = useFormContext<CheckoutFormFields>();
  const file = useWatch({ control: form.control, name: "payment_screenshot" });
  const [rejectReason, setRejectReason] = useState<RejectReason | null>(null);

  // The file lives in the form so it survives moving between steps; the
  // preview URL is derived from it and revoked when it changes or unmounts.
  const preview = useMemo<Preview | null>(
    () =>
      typeof File !== "undefined" && file instanceof File
        ? { file, url: URL.createObjectURL(file) }
        : null,
    [file],
  );
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview.url);
    },
    [preview],
  );

  const handleDrop = (files: File[]) => {
    const dropped = files[0];
    if (!dropped) return;
    setRejectReason(null);
    form.setValue("payment_screenshot", dropped, {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  const handleReject = (rejections: FileRejection[]) => {
    const tooLarge = rejections.some((r) =>
      r.errors.some((e) => e.code === "file-too-large"),
    );
    setRejectReason(
      tooLarge ? "screenshot_too_large" : "screenshot_invalid_type",
    );
  };

  const clearPreview = () => {
    form.setValue("payment_screenshot", undefined as unknown as File, {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  const fieldError = form.formState.errors.payment_screenshot?.message;

  return {
    form,
    preview,
    handleDrop,
    handleReject,
    clearPreview,
    rejectReason,
    fieldError,
  };
};

export default useContainer;

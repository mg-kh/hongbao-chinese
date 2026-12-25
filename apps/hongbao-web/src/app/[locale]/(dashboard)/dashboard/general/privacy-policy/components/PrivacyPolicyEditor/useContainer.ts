import useApiQuery from "@/hooks/fetching/useApiQuery";
import useMutationQuery from "@/hooks/fetching/useMutationQuery";
import { TErrorOptions } from "@/types/general.type";
import { showErrorNoti, showSuccessNoti } from "@/utils/notifications-helper";
import { modals } from "@mantine/modals";
import { useQueryClient } from "@tanstack/react-query";
import { createElement, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { TPrivacyPolicyRes } from "@/app/[locale]/(dashboard)/dashboard/general/types/general.type";

export type TPolicyLocale = TPrivacyPolicyRes["locale"];

type FormField = { content: string };

const detailKey = (locale: TPolicyLocale) => ["privacy_policy", locale];

const useContainer = () => {
  const queryClient = useQueryClient();
  const [locale, setLocale] = useState<TPolicyLocale>("en");

  const form = useForm<FormField>({ defaultValues: { content: "" } });
  const { handleSubmit, reset, formState } = form;

  const { data: policy, isLoading } = useApiQuery<
    { data: TPrivacyPolicyRes },
    TPrivacyPolicyRes
  >({
    url: `dashboard/general/privacy-policy/${locale}`,
    key: detailKey(locale),
    select: (res) => res?.data,
  });

  // The detail query isn't invalidated after saving: refetching would push
  // the same HTML back into the editor and move the cursor. The PUT response
  // has the same shape, so it is written to the cache instead.
  const { mutate: save, isPending } = useMutationQuery<{
    data: TPrivacyPolicyRes;
  }>({
    url: `dashboard/general/privacy-policy/${locale}`,
    method: "put",
    invalidateKeys: ["public_privacy_policy"],
  });

  useEffect(() => {
    if (policy) reset({ content: policy.content ?? "" });
  }, [policy, reset]);

  const handleFormSubmit = handleSubmit((data) => {
    save(data, {
      onSuccess: (res) => {
        queryClient.setQueryData(detailKey(locale), res);
        showSuccessNoti();
      },
      onError: (e: TErrorOptions) => showErrorNoti(e.message),
    });
  });

  // Switching language loads the other document, so unsaved edits would be lost.
  const changeLocale = (next: string) => {
    if (next === locale) return;
    const go = () => setLocale(next as TPolicyLocale);
    if (!formState.isDirty) return go();
    modals.openConfirmModal({
      title: "Discard unsaved changes?",
      centered: true,
      children: createElement(
        "p",
        { className: "text-sm" },
        "Your edits to this language haven't been saved yet.",
      ),
      labels: { confirm: "Discard", cancel: "Keep editing" },
      confirmProps: { color: "red" },
      onConfirm: go,
    });
  };

  return {
    form,
    locale,
    changeLocale,
    updatedAt: policy?.updatedAt ?? null,
    isLoading,
    isPending,
    isDirty: formState.isDirty,
    handleFormSubmit,
  };
};

export default useContainer;

import { clerkErrorMessage } from "@/utils/clerkErrorMessage";
import { showErrorNoti, showSuccessNoti } from "@/utils/notifications-helper";
import { useReverification, useSession, useUser } from "@clerk/nextjs";
import {
  isClerkAPIResponseError,
  isReverificationCancelledError,
} from "@clerk/nextjs/errors";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";

/** Clerk's default minimum; Clerk still enforces its own rules on save. */
const MIN_PASSWORD_LENGTH = 8;

export type PasswordCheck = { key: string; label: string; met: boolean };

/**
 * Which form field a Clerk error belongs to: a wrong current password goes
 * under "Current password", a rejected new one (too weak, found in a data
 * breach…) under "New password". Anything else is shown as a toast.
 */
const errorField = (
  error: unknown,
): "currentPassword" | "newPassword" | undefined => {
  if (!isClerkAPIResponseError(error)) return undefined;
  const first = error.errors[0];
  const param = first?.meta?.paramName;
  if (first?.code === "form_password_incorrect" || param === "current_password")
    return "currentPassword";
  if (param === "new_password" || param === "password") return "newPassword";
  return undefined;
};

/** "oauth_google" / "google" → "Google". */
const providerLabel = (provider: string) => {
  const name = provider.replace(/^oauth_/, "");
  return name.charAt(0).toUpperCase() + name.slice(1);
};

const useContainer = () => {
  const t = useTranslations("Profile.Settings.PasswordForm");
  const { user, isLoaded } = useUser();
  const { session } = useSession();

  const schema = useMemo(
    () =>
      z
        .object({
          currentPassword: z.string().min(1, t("current_required")),
          newPassword: z
            .string()
            .min(
              MIN_PASSWORD_LENGTH,
              t("new_too_short", { min: MIN_PASSWORD_LENGTH }),
            ),
          confirmPassword: z.string(),
          signOutOfOtherSessions: z.boolean(),
        })
        .refine((v) => v.newPassword === v.confirmPassword, {
          path: ["confirmPassword"],
          message: t("mismatch"),
        })
        .refine((v) => v.newPassword !== v.currentPassword, {
          path: ["newPassword"],
          message: t("same_as_current"),
        }),
    [t],
  );
  type FormField = z.infer<typeof schema>;

  const form = useForm<FormField>({
    mode: "onTouched",
    resolver: zodResolver(schema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
      signOutOfOtherSessions: true,
    },
  });
  const { handleSubmit, reset, control, setError } = form;
  const [isSaving, setIsSaving] = useState(false);

  /**
   * Changing the password is a sensitive action: Clerk wants the session
   * re-verified within the last few minutes. The user has just typed their
   * current password, so verify with it here instead of letting Clerk pop up
   * its own dialog asking for the same password again. Returns false when
   * Clerk still wants more (a second factor for accounts with 2-step
   * verification); then useReverification below shows Clerk's dialog for it.
   */
  const verifyWithPassword = async (password: string) => {
    if (!session) return false;
    const started = await session.startVerification({ level: "first_factor" });
    if (started.status === "complete") return true;
    if (started.status !== "needs_first_factor") return false;
    const attempt = await session.attemptFirstFactorVerification({
      strategy: "password",
      password,
    });
    return attempt.status === "complete";
  };

  // Fallback only: if the session still needs verifying (2-step accounts),
  // this shows Clerk's dialog and retries the call.
  const updatePassword = useReverification(
    (params: {
      currentPassword: string;
      newPassword: string;
      signOutOfOtherSessions: boolean;
    }) => user!.updatePassword(params),
  );

  const handleFormSubmit = handleSubmit(
    async ({ currentPassword, newPassword, signOutOfOtherSessions }) => {
      if (!user) return;
      setIsSaving(true);
      try {
        await verifyWithPassword(currentPassword);
        await updatePassword({
          currentPassword,
          newPassword,
          signOutOfOtherSessions,
        });
        reset();
        showSuccessNoti(t("saved"));
      } catch (error) {
        if (isReverificationCancelledError(error)) return;
        const message = clerkErrorMessage(error) || t("save_failed");
        const field = errorField(error);
        if (field) setError(field, { message }, { shouldFocus: true });
        else showErrorNoti(message);
      } finally {
        setIsSaving(false);
      }
    },
  );

  // Strength hints only: the real rules are Clerk's, checked on save.
  const newPassword = useWatch({ control, name: "newPassword" }) ?? "";
  const checks: PasswordCheck[] = [
    {
      key: "length",
      label: t("rule_length", { min: MIN_PASSWORD_LENGTH }),
      met: newPassword.length >= MIN_PASSWORD_LENGTH,
    },
    {
      key: "case",
      label: t("rule_case"),
      met: /[a-z]/.test(newPassword) && /[A-Z]/.test(newPassword),
    },
    { key: "number", label: t("rule_number"), met: /\d/.test(newPassword) },
    {
      key: "symbol",
      label: t("rule_symbol"),
      met: /[^A-Za-z0-9]/.test(newPassword),
    },
  ];
  // A short password is weak whatever else it has.
  const strength = checks[0].met ? checks.filter((c) => c.met).length : 1;

  const providers = Array.from(
    new Set(
      (user?.externalAccounts ?? []).map((a) => providerLabel(a.provider)),
    ),
  );

  return {
    form,
    hasPassword: !!user?.passwordEnabled,
    providers,
    checks,
    strength: newPassword ? strength : 0,
    isLoading: !isLoaded,
    isSaving,
    handleFormSubmit,
  };
};

export default useContainer;

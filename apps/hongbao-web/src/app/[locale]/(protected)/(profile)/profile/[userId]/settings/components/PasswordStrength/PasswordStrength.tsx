import type { PasswordCheck } from "@/app/[locale]/(protected)/(profile)/profile/[userId]/settings/components/ChangePasswordCard/useContainer";
import { Text } from "@mantine/core";
import { CheckCircleIcon, CircleIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  /** 0 = nothing typed, 1-4 = weak … strong. */
  strength: number;
  checks: PasswordCheck[];
}

const barColor = [
  "",
  "bg-red-500",
  "bg-orange-400",
  "bg-yellow-500",
  "bg-green-600",
];
const labelKey = ["", "weak", "fair", "good", "strong"] as const;

/** Four-segment strength meter plus a checklist of what makes it stronger. */
const PasswordStrength: React.FC<Props> = ({ strength, checks }) => {
  const t = useTranslations("Profile.Settings.PasswordForm");

  return (
    <div className="flex flex-col gap-2.5 rounded-xl border border-gray-100 bg-gray-50/60 p-3.5">
      <div className="flex items-center justify-between gap-3">
        <Text size="xs" fw={600} c="gray.7">
          {t("strength")}
        </Text>
        <Text size="xs" fw={700} c="gray.7" aria-live="polite">
          {strength > 0 ? t(`strength_${labelKey[strength]}`) : "—"}
        </Text>
      </div>
      <div className="grid grid-cols-4 gap-1.5" aria-hidden>
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={`h-1.5 rounded-full transition-colors duration-200 ${
              i <= strength ? barColor[strength] : "bg-gray-200"
            }`}
          />
        ))}
      </div>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 mt-0.5">
        {checks.map((c) => (
          <li key={c.key} className="flex items-center gap-1.5">
            {c.met ? (
              <CheckCircleIcon
                size={15}
                weight="fill"
                className="shrink-0 text-green-600 dark:text-night-green"
              />
            ) : (
              <CircleIcon size={15} className="shrink-0 text-gray-400" />
            )}
            <Text size="xs" c={c.met ? "gray.8" : "dimmed"}>
              {c.label}
              <span className="sr-only">
                {c.met ? ` (${t("rule_met")})` : ""}
              </span>
            </Text>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default PasswordStrength;

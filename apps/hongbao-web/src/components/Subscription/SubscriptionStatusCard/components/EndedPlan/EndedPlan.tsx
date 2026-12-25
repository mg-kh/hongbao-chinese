import RubyButtonComponent from "@/components/Buttons/RubyButtonComponent/RubyButtonComponent";
import { Link } from "@/i18n/navigation";
import { Text } from "@mantine/core";
import {
  BookmarkSimpleIcon,
  CrownSimpleIcon,
  XCircleIcon,
} from "@phosphor-icons/react";
import { type MySubscription } from "@repo/shared";
import { format } from "date-fns";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  subscription: MySubscription;
  /** Calendar days since the plan ended; 0 is today. */
  daysSinceEnd: number;
}

const day = (iso: string) => format(new Date(iso), "dd MMM yyyy");

/**
 * Ended plan: the active card with its color drained - same layout and a full
 * grey bar - so Renew is the only thing that stands out.
 */
const EndedPlan: React.FC<Props> = ({ subscription, daysSinceEnd }) => {
  const t = useTranslations("Subscription.StatusCard");
  const { planName, startedAt, expiredAt } = subscription;

  return (
    <section
      aria-label={t("current_plan")}
      className="relative overflow-hidden rounded-3xl border border-gray-200 bg-surface shadow-sm"
    >
      <CrownSimpleIcon
        aria-hidden
        weight="fill"
        className="pointer-events-none absolute -top-8 -right-6 h-44 w-44 rotate-12 text-gray-100"
      />

      <div className="relative flex flex-col gap-6 p-5 sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <Text size="sm" fw={600} c="gray.6">
                {t("current_plan")}
              </Text>
              <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 text-xs font-bold text-red-700 dark:text-night-red">
                <XCircleIcon size={14} weight="fill" />
                {t("expired")}
              </span>
            </div>
            <Text
              component="h2"
              fw={800}
              c="gray.9"
              mt={8}
              className="text-2xl! leading-tight! wrap-break-word! sm:text-3xl!"
            >
              {planName ?? t("full_access")}
            </Text>
          </div>

          <RubyButtonComponent
            component={Link}
            href="/plans"
            radius="md"
            className="shrink-0!"
          >
            {t("renew")}
          </RubyButtonComponent>
        </div>

        <div>
          <Text
            fw={800}
            className="text-xl! text-red-700! dark:text-night-red!"
          >
            {t("ended_ago", { count: daysSinceEnd })}
          </Text>
          <div aria-hidden className="mt-3 h-2.5 rounded-full bg-gray-300" />
          <dl className="mt-3 flex justify-between gap-4 text-sm">
            {startedAt && (
              <div>
                <dt className="text-gray-600">{t("started")}</dt>
                <dd className="font-semibold text-gray-900">
                  {day(startedAt)}
                </dd>
              </div>
            )}
            {expiredAt && (
              <div className="ml-auto text-right">
                <dt className="text-gray-600">{t("ended")}</dt>
                <dd className="font-semibold text-gray-900">
                  {day(expiredAt)}
                </dd>
              </div>
            )}
          </dl>
        </div>
      </div>

      <div className="relative flex items-start gap-2.5 bg-hongbao-gold-50 px-5 py-4 text-sm text-gray-800 sm:px-7">
        <BookmarkSimpleIcon
          size={18}
          weight="fill"
          className="mt-0.5 shrink-0 text-hongbao-gold-800 dark:text-night-gold"
        />
        {t("progress_saved")}
      </div>
    </section>
  );
};

export default EndedPlan;

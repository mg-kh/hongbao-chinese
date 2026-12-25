import { Link } from "@/i18n/navigation";
import { Button, Text } from "@mantine/core";
import {
  CheckCircleIcon,
  CrownSimpleIcon,
  HourglassMediumIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react";
import { type MySubscription } from "@repo/shared";
import { format } from "date-fns";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  subscription: MySubscription;
  daysLeft: number;
  /** Share of the subscribed time that has passed, 0-100. */
  usedPct: number;
  isEndingSoon: boolean;
  ordersHref: string;
}

const day = (iso: string) => format(new Date(iso), "dd MMM yyyy");

/** Active plan: what it is and how much time is left. */
const ActivePlan: React.FC<Props> = ({
  subscription,
  daysLeft,
  usedPct,
  isEndingSoon,
  ordersHref,
}) => {
  const t = useTranslations("Subscription.StatusCard");
  const { planName, startedAt, expiredAt, pendingOrder } = subscription;
  const StatusIcon = isEndingSoon ? WarningCircleIcon : CheckCircleIcon;

  return (
    <section
      aria-label={t("current_plan")}
      className="relative overflow-hidden rounded-3xl bg-linear-to-br from-hongbao-red-700 to-hongbao-maroon-600 text-white shadow-lg ring-1 ring-hongbao-gold-400/60"
    >
      <CrownSimpleIcon
        aria-hidden
        weight="fill"
        className="pointer-events-none absolute -top-8 -right-6 h-44 w-44 rotate-12 text-white/5"
      />

      <div className="relative flex flex-col gap-6 p-5 sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <Text size="sm" fw={600} c="rgba(255, 255, 255, 0.85)">
                {t("current_plan")}
              </Text>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                  isEndingSoon
                    ? "bg-hongbao-gold-300 text-hongbao-maroon-700"
                    : "bg-white text-[#1b6e35]"
                }`}
              >
                <StatusIcon size={14} weight="fill" />
                {t(isEndingSoon ? "ending_soon" : "active")}
              </span>
            </div>
            <Text
              component="h2"
              fw={800}
              c="white"
              mt={8}
              className="text-2xl! leading-tight! wrap-break-word! sm:text-3xl!"
            >
              {planName ?? t("full_access")}
            </Text>
          </div>

          {!pendingOrder && (
            <Button
              component={Link}
              href="/plans"
              radius="md"
              className="shrink-0! bg-hongbao-gold-300! text-hongbao-maroon-700! hover:bg-hongbao-gold-400!"
            >
              {t("renew")}
            </Button>
          )}
        </div>

        {/* time left; the bar fills from the start date to the end date */}
        <div>
          <Text fw={800} className="text-xl! text-hongbao-gold-300!">
            {t("days_left", { count: daysLeft })}
          </Text>
          <div
            aria-hidden
            className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/30"
          >
            <div
              className="h-full min-w-2.5 rounded-full bg-hongbao-gold-300 transition-[width] duration-700 ease-out motion-reduce:transition-none starting:w-0!"
              style={{ width: `${usedPct}%` }}
            />
          </div>
          <dl className="mt-3 flex justify-between gap-4 text-sm">
            {startedAt && (
              <div>
                <dt className="text-white/80">{t("started")}</dt>
                <dd className="font-semibold">{day(startedAt)}</dd>
              </div>
            )}
            {expiredAt && (
              <div className="ml-auto text-right">
                <dt className="text-white/80">{t("ends")}</dt>
                <dd className="font-semibold">{day(expiredAt)}</dd>
              </div>
            )}
          </dl>
        </div>
      </div>

      {pendingOrder && (
        <div className="relative flex flex-col gap-2 bg-black/20 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <div className="flex min-w-0 items-start gap-2.5 text-sm">
            <HourglassMediumIcon
              size={18}
              weight="fill"
              className="mt-0.5 shrink-0 text-hongbao-gold-300"
            />
            <span className="min-w-0 wrap-break-word">
              {t("renewal_pending", {
                plan: pendingOrder.planName,
                orderNo: pendingOrder.orderNo,
              })}
            </span>
          </div>
          <Link
            href={ordersHref}
            className="ml-7 shrink-0 text-sm font-semibold text-hongbao-gold-300 hover:underline sm:ml-0"
          >
            {t("view_order")}
          </Link>
        </div>
      )}
    </section>
  );
};

export default ActivePlan;

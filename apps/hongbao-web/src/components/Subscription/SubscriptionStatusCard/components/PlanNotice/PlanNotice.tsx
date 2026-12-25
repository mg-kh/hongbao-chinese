import RubyButtonComponent from "@/components/Buttons/RubyButtonComponent/RubyButtonComponent";
import { Link } from "@/i18n/navigation";
import { Button, Text } from "@mantine/core";
import { CrownSimpleIcon, HourglassMediumIcon } from "@phosphor-icons/react";
import { SubscriptionState, type MySubscription } from "@repo/shared";
import { format } from "date-fns";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  subscription: MySubscription;
  ordersHref: string;
}

type NoticeState = Exclude<SubscriptionState, "ACTIVE" | "EXPIRED">;

const LOOKS: Record<
  NoticeState,
  { Icon: typeof CrownSimpleIcon; card: string; icon: string }
> = {
  NONE: {
    Icon: CrownSimpleIcon,
    card: "border-gray-200 bg-surface",
    icon: "bg-hongbao-red-50 text-hongbao-red-600 dark:text-night-red",
  },
  PENDING: {
    Icon: HourglassMediumIcon,
    card: "border-hongbao-gold-200 bg-hongbao-gold-50",
    icon: "bg-hongbao-gold-200 text-hongbao-gold-900 dark:text-night-gold",
  },
};

const day = (iso: string) => format(new Date(iso), "dd MMM yyyy");

/** No plan yet, or an order in review: what to do next. */
const PlanNotice: React.FC<Props> = ({ subscription, ordersHref }) => {
  const t = useTranslations("Subscription.StatusCard");
  const { pendingOrder } = subscription;
  const state = subscription.state as NoticeState;
  const { Icon, card, icon } = LOOKS[state];

  const facts =
    state === SubscriptionState.PENDING && pendingOrder
      ? [
          { label: t("plan"), value: pendingOrder.planName },
          { label: t("order_no"), value: pendingOrder.orderNo },
          { label: t("ordered_on"), value: day(pendingOrder.createdAt) },
        ]
      : [];

  return (
    <section
      aria-label={t("current_plan")}
      className={`flex flex-col gap-5 rounded-3xl border p-5 shadow-sm sm:flex-row sm:items-center sm:p-7 ${card}`}
    >
      <div
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${icon}`}
      >
        <Icon size={24} weight="fill" />
      </div>

      <div className="min-w-0 flex-1">
        <Text
          component="h2"
          fw={800}
          c="gray.9"
          className="text-lg! leading-snug!"
        >
          {t(`notice.${state}.title`)}
        </Text>
        <Text size="sm" c="gray.7" mt={4}>
          {t(`notice.${state}.body`)}
        </Text>
        {facts.length > 0 && (
          <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-3 text-sm">
            {facts.map(({ label, value }) => (
              <div key={label} className="min-w-0">
                <dt className="text-gray-600">{label}</dt>
                <dd className="font-semibold wrap-break-word text-gray-900">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      {state === SubscriptionState.PENDING ? (
        <Button
          component={Link}
          href={ordersHref}
          variant="default"
          radius="md"
          className="shrink-0!"
        >
          {t("view_order")}
        </Button>
      ) : (
        <RubyButtonComponent
          component={Link}
          href="/plans"
          radius="md"
          className="shrink-0!"
        >
          {t("see_plans")}
        </RubyButtonComponent>
      )}
    </section>
  );
};

export default PlanNotice;

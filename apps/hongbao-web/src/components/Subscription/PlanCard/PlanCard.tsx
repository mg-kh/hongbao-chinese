import RubyButtonComponent from "@/components/Buttons/RubyButtonComponent/RubyButtonComponent";
import useContainer from "@/components/Subscription/PlanCard/useContainer";
import { Link } from "@/i18n/navigation";
import { Button, Divider, Text } from "@mantine/core";
import { type SubscriptionPlan } from "@repo/shared";
import { IconCheck, IconHourglass, IconStarFilled } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  plan: SubscriptionPlan;
  /** The visitor is subscribed: buying adds to the time they have left. */
  isRenewal: boolean;
  /** An order is waiting for approval, so another can't be placed. */
  hasPendingOrder: boolean;
}

/** Card colors; "popular" is a filled red envelope with gold accents. */
const TONES = {
  default: {
    card: "bg-surface! shadow-sm! ring-1! ring-gray-200!",
    title: "text-gray-900!",
    price: "text-hongbao-red-600! dark:text-night-red!",
    check: "bg-hongbao-red-50! text-hongbao-red-600! dark:text-night-red!",
    muted: "gray.6",
    oldPrice: "gray.5",
    item: "gray.7",
    divider: "gray.2",
  },
  popular: {
    card: "bg-linear-to-b! from-hongbao-red-700! to-hongbao-maroon-600! shadow-xl! ring-2! ring-hongbao-gold-400!",
    title: "text-white!",
    price: "text-hongbao-gold-300!",
    check: "bg-hongbao-gold-300! text-hongbao-maroon-700!",
    muted: "rgba(255, 255, 255, 0.85)",
    oldPrice: "rgba(255, 255, 255, 0.75)",
    item: "white",
    divider: "rgba(255, 255, 255, 0.25)",
  },
} as const;

const money = (value: number) => value.toLocaleString("en-US");

const PlanCard: React.FC<Props> = ({ plan, isRenewal, hasPendingOrder }) => {
  const t = useTranslations("Subscription.PlanCard");
  const { price, onSale, perMonth, checkoutHref } = useContainer(plan);
  const tone = plan.isPopular ? TONES.popular : TONES.default;

  return (
    <div
      className={`relative! flex! h-full! flex-col! gap-5! rounded-3xl! p-6! ${tone.card}`}
    >
      {plan.isPopular && (
        <span className="absolute! -top-3.5! left-1/2! inline-flex! -translate-x-1/2! items-center! gap-1.5! rounded-full! bg-hongbao-gold-300! px-4! py-1! text-xs! font-bold! whitespace-nowrap! text-hongbao-maroon-700! shadow-md!">
          <IconStarFilled size={13} />
          {t("most_popular")}
        </span>
      )}
      <div className="flex! flex-col! gap-1.5!">
        <Text fw={800} size="lg" className={tone.title}>
          {plan.name}
        </Text>
        {plan.description && (
          <Text size="sm" c={tone.muted} className="whitespace-pre-line!">
            {plan.description}
          </Text>
        )}
      </div>

      <div className="flex! flex-col! gap-1!">
        {onSale && (
          <Text c={tone.oldPrice} fw={600} td="line-through">
            {money(plan.price)} MMK
          </Text>
        )}
        <div className="flex! flex-wrap! items-baseline! gap-x-2!">
          <Text
            component="span"
            fw={800}
            lh={1}
            className={`text-4xl! ${tone.price}`}
          >
            {money(price)}
          </Text>
          <Text component="span" size="sm" c={tone.muted}>
            MMK / {t("months", { count: plan.months })}
          </Text>
        </div>
        {plan.months > 1 && (
          <Text size="xs" c={tone.muted}>
            {t("per_month", { price: money(perMonth) })}
          </Text>
        )}
      </div>

      {plan.includes.length > 0 ? (
        <>
          <Divider color={tone.divider} />

          <ul className="flex! flex-1! flex-col! gap-2.5!">
            {plan.includes.map((text, i) => (
              <li key={i} className="flex! items-start! gap-2.5!">
                <span
                  className={`mt-0.5! flex! h-5! w-5! shrink-0! items-center! justify-center! rounded-full! ${tone.check}`}
                >
                  <IconCheck size={12} stroke={3} />
                </span>
                <Text size="sm" c={tone.item}>
                  {text}
                </Text>
              </li>
            ))}
          </ul>
        </>
      ) : (
        // Keeps the button at the bottom, level with the other cards.
        <div className="flex-1!" />
      )}

      {hasPendingOrder ? (
        <Button
          size="lg"
          radius="md"
          fullWidth
          disabled
          leftSection={<IconHourglass size={18} />}
        >
          {t("awaiting_approval")}
        </Button>
      ) : (
        <RubyButtonComponent
          component={Link}
          href={checkoutHref}
          size="lg"
          radius="md"
          fullWidth
          className={
            plan.isPopular
              ? "bg-none! bg-hongbao-gold-300! text-hongbao-maroon-700! hover:bg-hongbao-gold-200!"
              : undefined
          }
        >
          {t(isRenewal ? "renew" : "subscribe")}
        </RubyButtonComponent>
      )}
    </div>
  );
};

export default PlanCard;

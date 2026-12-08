"use client";

import { formatBlogDate } from "@/utils/formatBlogDate";
import { currencyFormatter } from "@/utils/currencyFormatter";
import {
  ActionIcon,
  Badge,
  CopyButton,
  Paper,
  Text,
  Tooltip,
} from "@mantine/core";
import { CheckIcon, CopyIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { TMyCoupon, TMyCouponStatus } from "@/app/[locale]/(protected)/(profile)/profile/[userId]/types/my-coupons.type";

const STATUS_COLOR: Record<TMyCouponStatus, string> = {
  AVAILABLE: "green",
  UPCOMING: "hongbao-gold",
  USED: "blue",
  EXPIRED: "gray",
  INACTIVE: "gray",
  SOLD_OUT: "gray",
};

interface Props {
  coupon: TMyCoupon;
}

/** A ticket-style coupon: discount on the left, code and terms on the right. */
const CouponCard: React.FC<Props> = ({ coupon }) => {
  const t = useTranslations("Profile.Coupons");
  const usable = coupon.status === "AVAILABLE" || coupon.status === "UPCOMING";

  const products = [
    ...coupon.courses.map((c) => c.title),
    ...coupon.mockTests.map((m) => m.title),
    ...coupon.flashcards.map((f) => f.name),
  ];
  const usesLeft =
    coupon.perUserLimit != null
      ? Math.max(coupon.perUserLimit - coupon.timesUsed, 0)
      : null;

  return (
    <Paper
      withBorder
      bdrs={16}
      className={`flex! overflow-hidden! border-gray-200! shadow-sm! ${usable ? "" : "opacity-60!"}`}
    >
      {/* discount stub */}
      <div
        className={`flex! w-28! shrink-0! flex-col! items-center! justify-center! gap-0.5! border-r-2! border-dashed! border-gray-200! px-2! py-4! text-center! sm:w-32! ${
          usable
            ? "bg-gradient-to-br! from-hongbao-red-500! to-hongbao-maroon-600! text-white!"
            : "bg-gray-100! text-gray-500!"
        }`}
      >
        <Text fw={800} className="text-2xl! leading-none!" c="inherit">
          {coupon.discountType === "PERCENTAGE"
            ? `${coupon.discountValue}%`
            : currencyFormatter({ value: coupon.discountValue })}
        </Text>
        <Text size="xs" fw={600} c="inherit" className="uppercase!">
          {t("off")}
        </Text>
      </div>

      {/* details */}
      <div className="flex! min-w-0! flex-1! flex-col! gap-1.5! p-3.5!">
        <div className="flex! items-center! justify-between! gap-2!">
          <div className="flex! min-w-0! items-center! gap-1!">
            <Text fw={700} c="gray.8" ff="monospace" className="truncate!">
              {coupon.code}
            </Text>
            {usable && (
              <CopyButton value={coupon.code} timeout={1500}>
                {({ copied, copy }) => (
                  <Tooltip label={copied ? t("copied") : t("copy")} withArrow>
                    <ActionIcon
                      variant="subtle"
                      color={copied ? "green" : "gray"}
                      size="sm"
                      onClick={copy}
                      aria-label={t("copy")}
                    >
                      {copied ? (
                        <CheckIcon size={14} />
                      ) : (
                        <CopyIcon size={14} />
                      )}
                    </ActionIcon>
                  </Tooltip>
                )}
              </CopyButton>
            )}
          </div>
          <Badge
            size="sm"
            variant="light"
            color={STATUS_COLOR[coupon.status]}
            className="shrink-0!"
          >
            {t(`status.${coupon.status}`)}
          </Badge>
        </div>

        {coupon.description && (
          <Text size="sm" c="gray.6" lineClamp={2}>
            {coupon.description}
          </Text>
        )}

        <Text size="xs" c="gray.6" lineClamp={2}>
          {t("applies_to")}:{" "}
          {products.length ? products.join(", ") : t("all_products")}
        </Text>

        <Text size="xs" c="gray.5">
          {coupon.status === "UPCOMING" && coupon.startsAt
            ? t("starts_on", { date: formatBlogDate(coupon.startsAt) })
            : coupon.expiresAt
              ? t("valid_until", { date: formatBlogDate(coupon.expiresAt) })
              : t("no_expiry")}
          {usesLeft != null &&
            usable &&
            ` · ${t("uses_left", { count: usesLeft })}`}
        </Text>
      </div>
    </Paper>
  );
};

export default CouponCard;

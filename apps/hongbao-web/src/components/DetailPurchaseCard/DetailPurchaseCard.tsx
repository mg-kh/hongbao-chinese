import RubyButtonComponent from "@/components/Buttons/RubyButtonComponent/RubyButtonComponent";
import FlashSaleCountdown from "@/components/FlashSaleCountdown/FlashSaleCountdown";
import PriceText from "@/components/MiscellaneousComponents/PriceText/PriceText";
import useContainer from "@/components/DetailPurchaseCard/useContainer";
import { Badge, Button, Divider, Text } from "@mantine/core";
import {
  IconBolt,
  IconCheck,
  IconShoppingBagCheck,
  IconShoppingBagPlus,
} from "@tabler/icons-react";
import { PromotionType, type ProductPromotion } from "@repo/shared";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  /** Optional media on top of the card, e.g. a preview video. */
  media?: React.ReactNode;
  price: number;
  perTime: number;
  isFree: boolean;
  /** One-off price with lifetime access (flashcard decks). */
  lifetime?: boolean;
  /** Percentage off. */
  discount?: number;
  /** Live promotion: its sale price replaces `price` (the list price). */
  promotion?: ProductPromotion | null;
  includedItems?: string[];
  inCart: boolean;
  onBuyNow: () => void;
  onToggleCart: () => void;
}

/** Sticky-sidebar purchase card for product detail pages. */
const DetailPurchaseCard: React.FC<Props> = ({
  media,
  price,
  perTime,
  isFree,
  lifetime,
  discount = 0,
  promotion,
  includedItems = [],
  inCart,
  onBuyNow,
  onToggleCart,
}) => {
  const t = useTranslations("Shared.DetailPurchaseCard");
  const { handlePromotionEnd } = useContainer();
  const onSale = !isFree && !!promotion && promotion.salePrice < price;
  // "-N%" only for percent-off promotions; an amount off shows no tag.
  const pct = onSale
    ? promotion.discountType === PromotionType.PERCENTAGE
      ? promotion.discountValue
      : 0
    : discount;

  return (
    <div className="overflow-hidden! rounded-[24px]! bg-surface! shadow-[0_24px_48px_-24px_rgba(122,20,30,0.35)]! ring-1! ring-gray-200!">
      {media && <div className="p-2!">{media}</div>}

      <div
        className={`flex! flex-col! gap-5! px-5! pb-6! sm:px-6! ${media ? "pt-3!" : "pt-6!"}`}
      >
        <div className="flex! flex-col! gap-2!">
          {!isFree && pct > 0 && (
            <Badge
              size="md"
              variant="light"
              color="hongbao-red"
              className="w-fit!"
            >
              {t("percent_off", { pct })}
            </Badge>
          )}
          {onSale && (
            <Text size="xs" fw={600} c="hongbao-red">
              {promotion.name}
            </Text>
          )}
          {onSale && promotion.endsAt && (
            <div
              role="group"
              aria-label={t("sale_ends_in")}
              className="flex! flex-wrap! items-center! justify-between! gap-2! rounded-xl! bg-gradient-to-r! from-hongbao-red-50! to-hongbao-gold-50! px-3! py-2.5! ring-1! ring-hongbao-red-100! dark:from-night-red/10! dark:to-night-red/5! dark:ring-night-red/25!"
            >
              <span className="inline-flex! items-center! gap-1.5! text-xs! font-bold! text-hongbao-red-600! dark:text-night-red!">
                <IconBolt size={14} fill="currentColor" />
                {t("sale_ends_in")}
              </span>
              <FlashSaleCountdown
                target={promotion.endsAt}
                onEnd={handlePromotionEnd}
                size="md"
              />
            </div>
          )}
          <PriceText
            data={{
              price: onSale ? promotion.salePrice : price,
              originalPrice: onSale ? price : undefined,
              perTime,
              isFree,
              lifetime,
            }}
          />
        </div>

        <div className="flex! flex-col! gap-2.5!">
          <RubyButtonComponent size="lg" fullWidth onClick={onBuyNow}>
            {t("buy_now")}
          </RubyButtonComponent>
          <Button
            size="lg"
            radius="md"
            fullWidth
            variant={inCart ? "light" : "default"}
            color="hongbao-red"
            onClick={onToggleCart}
            leftSection={
              inCart ? (
                <IconShoppingBagCheck size={18} />
              ) : (
                <IconShoppingBagPlus size={18} />
              )
            }
          >
            {inCart ? t("in_cart") : t("add_to_cart")}
          </Button>
        </div>

        {includedItems.length > 0 && (
          <>
            <Divider color="gray.2" />
            <div className="flex! flex-col! gap-3!">
              <Text fw={700} size="sm">
                {t("whats_included")}
              </Text>
              <ul className="flex! flex-col! gap-2.5!">
                {includedItems.map((item) => (
                  <li key={item} className="flex! items-start! gap-2.5!">
                    <span className="mt-0.5! flex! h-5! w-5! shrink-0! items-center! justify-center! rounded-full! bg-hongbao-red-50! text-hongbao-red-600! dark:text-night-red!">
                      <IconCheck size={12} stroke={3} />
                    </span>
                    <Text size="sm" c="gray.7">
                      {item}
                    </Text>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default DetailPurchaseCard;

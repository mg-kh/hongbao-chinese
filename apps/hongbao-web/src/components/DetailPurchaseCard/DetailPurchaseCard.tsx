import RubyButtonComponent from "@/components/Buttons/RubyButtonComponent/RubyButtonComponent";
import PriceText from "@/components/MiscellaneousComponents/PriceText/PriceText";
import { Badge, Button, Divider, Text } from "@mantine/core";
import {
  IconCheck,
  IconShoppingBagCheck,
  IconShoppingBagPlus,
} from "@tabler/icons-react";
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
  includedItems = [],
  inCart,
  onBuyNow,
  onToggleCart,
}) => {
  const t = useTranslations("Shared.DetailPurchaseCard");

  return (
    <div className="overflow-hidden! rounded-[24px]! bg-surface! shadow-[0_24px_48px_-24px_rgba(122,20,30,0.35)]! ring-1! ring-gray-200!">
      {media && <div className="p-2!">{media}</div>}

      <div
        className={`flex! flex-col! gap-5! px-5! pb-6! sm:px-6! ${media ? "pt-3!" : "pt-6!"}`}
      >
        <div className="flex! flex-col! gap-2!">
          {!isFree && discount > 0 && (
            <Badge
              size="md"
              radius="sm"
              variant="light"
              color="hongbao-red"
              className="w-fit!"
            >
              {t("percent_off", { pct: discount })}
            </Badge>
          )}
          <PriceText data={{ price, perTime, isFree, lifetime }} />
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

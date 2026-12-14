import RubyButtonComponent from "@/components/Buttons/RubyButtonComponent/RubyButtonComponent";
import PriceText from "@/components/MiscellaneousComponents/PriceText/PriceText";
import type { ProductPromotion } from "@repo/shared";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  price: number;
  perTime: number;
  isFree: boolean;
  /** One-off price with lifetime access (flashcard decks). */
  lifetime?: boolean;
  /** Live promotion: its sale price replaces `price` (the list price). */
  promotion?: ProductPromotion | null;
  onBuyNow: () => void;
}

/** Keeps price + Buy Now in reach on small screens, where the purchase card scrolls away. */
const MobilePurchaseBar: React.FC<Props> = ({
  price,
  perTime,
  isFree,
  lifetime,
  promotion,
  onBuyNow,
}) => {
  const onSale = !isFree && !!promotion && promotion.salePrice < price;
  const t = useTranslations("Shared.MobilePurchaseBar");

  return (
    <div className="sticky! bottom-3! z-20! flex! items-center! justify-between! gap-3! rounded-2xl! border! border-gray-200! bg-surface/95! p-3! shadow-[0_-4px_16px_-8px_rgba(0,0,0,0.15)]! backdrop-blur-md! lg:hidden!">
      <PriceText
        data={{
          price: onSale ? promotion.salePrice : price,
          originalPrice: onSale ? price : undefined,
          perTime,
          isFree,
          lifetime,
        }}
        size="sm"
      />
      <RubyButtonComponent
        size="md"
        onClick={onBuyNow}
        className="shrink-0! min-w-[140px]!"
      >
        {t("buy_now")}
      </RubyButtonComponent>
    </div>
  );
};

export default MobilePurchaseBar;

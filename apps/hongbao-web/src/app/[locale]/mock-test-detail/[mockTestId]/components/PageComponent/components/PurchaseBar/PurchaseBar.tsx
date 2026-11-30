"use client";

import RubyButtonComponent from "@/components/Buttons/RubyButtonComponent/RubyButtonComponent";
import PriceText from "@/components/MiscellaneousComponents/PriceText/PriceText";
import { Button } from "@mantine/core";
import { IconShoppingBagCheck, IconShoppingBagPlus } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  price: number;
  perTime: number;
  isFree: boolean;
  inCart: boolean;
  onBuyNow: () => void;
  onToggleCart: () => void;
}

/** Price + Add to cart / Buy now card, matching the course-detail page. */
const PurchaseBar: React.FC<Props> = ({
  price,
  perTime,
  isFree,
  inCart,
  onBuyNow,
  onToggleCart,
}) => {
  const t = useTranslations("MockTestDetail.PageComponent");

  return (
    <div className="w-full! lg:mx-auto! lg:w-2/3!">
      <div className="flex! flex-col! items-stretch! justify-between! gap-4! sm:flex-row! sm:items-center!">
        <PriceText data={{ price, perTime, isFree }} />
        <div className="flex! w-full! flex-nowrap! gap-2.5! sm:w-auto!">
          <Button
            size="lg"
            radius="md"
            variant={inCart ? "light" : "default"}
            color="hongbao-red"
            onClick={onToggleCart}
            className="flex-1! sm:flex-none!"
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
          <RubyButtonComponent
            size="lg"
            onClick={onBuyNow}
            className="flex-1! sm:flex-none! sm:min-w-[180px]!"
          >
            {t("buy_now")}
          </RubyButtonComponent>
        </div>
      </div>
    </div>
  );
};

export default PurchaseBar;

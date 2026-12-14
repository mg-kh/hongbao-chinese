"use client";

import { Carousel } from "@mantine/carousel";
import "@mantine/carousel/styles.css";
import { Button, Text } from "@mantine/core";
import {
  ArrowRightIcon,
  CaretLeftIcon,
  CaretRightIcon,
} from "@phosphor-icons/react";
import { PromotionStatus } from "@repo/shared";
import { useTranslations } from "next-intl";
import React from "react";
import FlashSaleCountdown from "@/components/FlashSaleCountdown/FlashSaleCountdown";
import ProductCard from "@/app/[locale]/shop/components/ShopPage/components/ProductCard/ProductCard";
import type { TFlashSale } from "@/app/[locale]/shop/hooks/useFlashSales";

interface Props {
  sale: TFlashSale;
  onCountdownEnd: () => void;
  /** Live sales only: turns on the "On sale" filter and scrolls to results. */
  onShopDeals?: () => void;
}

/** One flash sale inside a tab: name, countdown, CTA and its product row. */
const SaleBlock: React.FC<Props> = ({ sale, onCountdownEnd, onShopDeals }) => {
  const t = useTranslations("Shop.FlashSale");
  const live = sale.status === PromotionStatus.LIVE;
  const target = live ? sale.endsAt : sale.startsAt;

  return (
    <section aria-label={sale.name} className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <Text fw={700} size="sm" lineClamp={1} className="text-gray-900!">
            {sale.name}
          </Text>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {target && (
            <div className="flex items-center gap-2">
              <Text size="xs" fw={700} c="gray.7">
                {live ? t("ends_in") : t("starts_in")}
              </Text>
              <FlashSaleCountdown target={target} onEnd={onCountdownEnd} />
            </div>
          )}
          {live && onShopDeals && (
            <Button
              onClick={onShopDeals}
              size="xs"
              radius="xl"
              color="hongbao-red"
              rightSection={<ArrowRightIcon size={12} weight="bold" />}
            >
              {t("shop_all_deals")}
            </Button>
          )}
        </div>
      </div>

      {/* Swipe, use the arrows or tap a dot (one per page). Arrows and dots
          only appear when the row overflows; at either end the arrow that
          can't move is dimmed. */}
      <Carousel
        withIndicators
        slideSize={{ base: "190px", sm: "240px" }}
        slideGap={12}
        controlSize={34}
        controlsOffset={4}
        emblaOptions={{
          align: "start",
          containScroll: "trimSnaps",
          slidesToScroll: "auto",
        }}
        previousControlIcon={<CaretLeftIcon size={16} weight="bold" />}
        nextControlIcon={<CaretRightIcon size={16} weight="bold" />}
        classNames={{
          // Room for the card's hover lift and shadow, which the viewport clips.
          viewport: "pt-1",
          // Both arrows inactive = nothing to scroll, so hide the pair.
          controls: "[&:not(:has(>:not([data-inactive])))]:hidden!",
          control:
            "border-0! bg-surface! text-gray-700! opacity-100! shadow-md! ring-1! ring-gray-200! transition-[color,opacity]! hover:text-hongbao-red-600! dark:hover:text-night-red! data-[inactive]:cursor-default! data-[inactive]:opacity-40! data-[inactive]:hover:text-gray-700!",
          // Below the cards rather than over them; hidden with a single page.
          indicators:
            "relative! inset-auto! mt-3! gap-1.5! [&:has(>:only-child)]:hidden!",
          indicator: `h-2! w-2! rounded-full! bg-gray-300! opacity-100! shadow-none! transition-all! duration-300! data-[active]:w-5! ${
            live
              ? "data-[active]:bg-hongbao-red-500!"
              : "data-[active]:bg-blue-600!"
          }`,
        }}
      >
        {sale.items.map(({ product, teaserPrice }) => (
          <Carousel.Slide key={product.id} className="pb-1">
            <ProductCard
              product={product}
              teaser={
                teaserPrice !== undefined && sale.startsAt
                  ? { price: teaserPrice, startsAt: sale.startsAt }
                  : undefined
              }
            />
          </Carousel.Slide>
        ))}
      </Carousel>
    </section>
  );
};

export default SaleBlock;

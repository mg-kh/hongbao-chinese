"use client";

import { Button } from "@mantine/core";
import { useTranslations } from "next-intl";
import React from "react";
import { SHOP_PAGE_SIZE } from "@/app/[locale]/shop/components/ShopPage/useContainer";

interface Props {
  shown: number;
  total: number;
  onLoadMore: () => void;
}

/** "Load N more" under the grid; renders nothing once every product is shown. */
const LoadMore: React.FC<Props> = ({ shown, total, onLoadMore }) => {
  const t = useTranslations("Shop.LoadMore");
  if (shown >= total) return null;

  return (
    <div className="mx-auto! mt-8! w-full! max-w-xs!">
      <Button
        onClick={onLoadMore}
        variant="outline"
        color="hongbao-red"
        radius="xl"
        fullWidth
      >
        {t("load_more", { count: Math.min(total - shown, SHOP_PAGE_SIZE) })}
      </Button>
    </div>
  );
};

export default LoadMore;

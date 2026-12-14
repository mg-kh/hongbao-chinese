import useApiQuery from "@/hooks/fetching/useApiQuery";
import { PromotionStatus, type FlashSale } from "@repo/shared";
import { useMemo } from "react";
import type {
  TShopProduct,
  TShopProductRes,
} from "@/app/[locale]/shop/types/shop.type";
import { toMonthlyPrice } from "@/app/[locale]/shop/utils/productPricing";
import { toShopProduct } from "@/app/[locale]/shop/utils/toShopProduct";

export const FLASH_SALES_URL = "shop/flash-sales";

export type TFlashSaleItem = {
  product: TShopProduct;
  /** Upcoming sales only: the unit price once the sale starts. */
  teaserPrice?: number;
};

export type TFlashSale = Omit<FlashSale, "products"> & {
  items: TFlashSaleItem[];
};

// Module-level so react-query doesn't see a new function every render.
const selectData = (res: { data: FlashSale<TShopProductRes>[] }) =>
  res?.data ?? [];

/** Live and upcoming time-boxed promotions for the shop's Flash Sale section. */
const useFlashSales = () => {
  const { data, isLoading, refetch } = useApiQuery<
    { data: FlashSale<TShopProductRes>[] },
    FlashSale<TShopProductRes>[]
  >({
    url: FLASH_SALES_URL,
    select: selectData,
    staleTime: 30_000,
  });

  const sales = useMemo<TFlashSale[]>(
    () =>
      (data ?? []).map(({ products, ...sale }) => ({
        ...sale,
        items: products.map((p) => ({
          product: toShopProduct(p),
          ...(sale.status === PromotionStatus.SCHEDULED && {
            teaserPrice: toMonthlyPrice(
              p.flashSalePrice,
              p.type === "flashcard" ? null : p.perTime,
            ),
          }),
        })),
      })),
    [data],
  );

  return { sales, isLoading, refetch };
};

export default useFlashSales;

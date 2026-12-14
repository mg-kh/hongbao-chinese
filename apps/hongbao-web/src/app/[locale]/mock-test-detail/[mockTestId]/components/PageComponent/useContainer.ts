import { TShopProduct } from "@/app/[locale]/shop/types/shop.type";
import {
  promotionFields,
  toMonthlyPrice,
} from "@/app/[locale]/shop/utils/productPricing";
import useMockTestDetail from "@/hooks/global-data-fetching/useMockTestDetail";
import useCart from "@/hooks/useCart";
import { useRouter } from "@/i18n/navigation";
import { useMounted } from "@mantine/hooks";
import { useTranslations } from "next-intl";
import { useCallback, useMemo } from "react";

const useContainer = () => {
  const t = useTranslations("MockTestDetail.PageComponent");
  const router = useRouter();
  const { mockTestDetail, isFetching, isLoading } = useMockTestDetail();
  const { isInCart, addItem, toggleItem } = useCart();
  // Cart state lives in localStorage, so it's only trustworthy after mount.
  const mounted = useMounted();

  /** Same shape `useShopProducts` builds, so the cart treats it identically. */
  const product = useMemo<TShopProduct | null>(() => {
    if (!mockTestDetail) return null;
    const price = mockTestDetail.price ?? 0;
    const perTime = mockTestDetail.perTime ?? 0;
    return {
      id: mockTestDetail.id,
      type: "mock-test",
      title: mockTestDetail.title,
      description: mockTestDetail.description ?? "",
      imageUrl: mockTestDetail.imageUrl ?? null,
      level: mockTestDetail.category?.name ?? "",
      // The API price covers `perTime` months; the store sells by the month.
      price: toMonthlyPrice(price, perTime),
      ...promotionFields(price, perTime, mockTestDetail.promotion),
      isFree: price === 0,
      testCount: mockTestDetail.questionCount,
      detailHref: `/mock-test-detail/${mockTestDetail.id}`,
    };
  }, [mockTestDetail]);

  const inCart = mounted && !!product && isInCart(product.id);

  /** "What's included" checklist for the purchase card. */
  const includedItems = useMemo(() => {
    if (!mockTestDetail) return [];
    const items = [t("papers_count", { count: mockTestDetail.quizzes.length })];
    if (mockTestDetail.questionCount > 0) {
      items.push(t("questions_count", { count: mockTestDetail.questionCount }));
    }
    return items;
  }, [mockTestDetail, t]);

  const handleBuyNow = useCallback(() => {
    if (!product) return;
    if (addItem(product)) router.push("/shop/cart");
  }, [addItem, product, router]);

  const handleToggleCart = useCallback(() => {
    if (product) toggleItem(product);
  }, [product, toggleItem]);

  return {
    mockTestDetail,
    isFetching,
    isLoading,
    inCart,
    includedItems,
    handleBuyNow,
    handleToggleCart,
  };
};

export default useContainer;

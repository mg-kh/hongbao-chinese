import { TShopProduct } from "@/app/[locale]/shop/types/shop.type";
import { promotionFields } from "@/app/[locale]/shop/utils/productPricing";
import useFlashcardDetail from "@/hooks/global-data-fetching/useFlashcardDetail";
import useCart from "@/hooks/useCart";
import { useRouter } from "@/i18n/navigation";
import { useMounted } from "@mantine/hooks";
import { useTranslations } from "next-intl";
import { useCallback, useMemo } from "react";

const useContainer = () => {
  const t = useTranslations("FlashcardDetail.PageComponent");
  const router = useRouter();
  const { flashcardDetail, isFetching, isLoading } = useFlashcardDetail();
  const { isInCart, addItem, toggleItem } = useCart();
  // Cart state lives in localStorage, so it's only trustworthy after mount.
  const mounted = useMounted();

  /** Same shape `useShopProducts` builds, so the cart treats it identically. */
  const product = useMemo<TShopProduct | null>(() => {
    if (!flashcardDetail) return null;
    const price = flashcardDetail.price ?? 0;
    return {
      id: flashcardDetail.id,
      type: "flashcard",
      title: flashcardDetail.name,
      description: "",
      imageUrl: flashcardDetail.imageUrl ?? null,
      level: flashcardDetail.category?.name ?? "",
      // Decks are a one-off purchase: the full price, lifetime access.
      price,
      ...promotionFields(price, null, flashcardDetail.promotion),
      isFree: price === 0,
      cardCount: flashcardDetail.cardCount,
      lifetime: true,
      detailHref: `/flashcard-detail/${flashcardDetail.id}`,
    };
  }, [flashcardDetail]);

  const inCart = mounted && !!product && isInCart(product.id);

  /** "What's included" checklist for the purchase card. */
  const includedItems = useMemo(() => {
    if (!flashcardDetail) return [];
    return [
      t("cards_count", { count: flashcardDetail.cardCount }),
      t("included_lifetime"),
      t("included_strokes"),
      t("included_memo_space"),
      t("included_flash_map"),
    ];
  }, [flashcardDetail, t]);

  const handleBuyNow = useCallback(() => {
    if (!product) return;
    if (addItem(product)) router.push("/shop/cart");
  }, [addItem, product, router]);

  const handleToggleCart = useCallback(() => {
    if (product) toggleItem(product);
  }, [product, toggleItem]);

  return {
    flashcardDetail,
    isFetching,
    isLoading,
    inCart,
    includedItems,
    handleBuyNow,
    handleToggleCart,
  };
};

export default useContainer;

import { useMounted } from "@mantine/hooks";
import useCart from "@/hooks/useCart";
import type { TShopProduct } from "@/app/[locale]/shop/types/shop.type";
import { getSavings } from "@/app/[locale]/shop/utils/productPricing";
import {
  productRating,
  productSold,
} from "@/app/[locale]/shop/utils/productSignals";

/** Cart state, deal badges and listing signals for one product card. */
const useContainer = (product: TShopProduct) => {
  const { isInCart, getLifetimeLock, toggleItem } = useCart();
  // Cart state lives in localStorage, so it's only trustworthy after mount.
  const mounted = useMounted();
  const inCart = mounted && isInCart(product.id);
  // Lifetime product already owned or awaiting approval: can't add it again.
  const lock = mounted && !inCart ? getLifetimeLock(product.id) : null;

  const hasDiscount = !product.isFree && product.discount > 0;
  const savings = getSavings(product);

  return {
    inCart,
    lock,
    toggle: () => toggleItem(product),
    hasDiscount,
    savings,
    rating: productRating(product.id),
    sold: productSold(product.id),
  };
};

export default useContainer;

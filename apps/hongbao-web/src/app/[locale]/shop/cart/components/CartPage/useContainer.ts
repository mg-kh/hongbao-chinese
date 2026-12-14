"use client";

import useCart, { LOCK_ERROR_KEY } from "@/hooks/useCart";
import useCartPriceSync from "@/hooks/useCartPriceSync";
import { showErrorNoti } from "@/utils/notifications-helper";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "@/i18n/navigation";
import { useMounted } from "@mantine/hooks";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";

const useContainer = () => {
  const cart = useCart();
  useCartPriceSync();
  const mounted = useMounted();
  const router = useRouter();
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const tCart = useTranslations("Cart");

  // A line may have been added before its order was placed (another tab or
  // device); it has to go before checkout.
  const lockedItem = cart.items.find((i) => cart.getLifetimeLock(i.product.id));
  const goToCheckout = () => {
    const lock = lockedItem && cart.getLifetimeLock(lockedItem.product.id);
    if (lockedItem && lock) {
      showErrorNoti(
        tCart(LOCK_ERROR_KEY[lock], { title: lockedItem.product.title }),
      );
      return;
    }
    router.push("/shop/checkout");
  };

  // Checkout needs an account: signed-out visitors get a button to the sign-in
  // page instead, which brings them back to checkout afterwards.
  const { isLoaded, isSignedIn } = useAuth();
  const locale = useLocale();
  const signInHref =
    isLoaded && !isSignedIn
      ? `/${locale}/sign-in?redirect_url=${encodeURIComponent(`/${locale}/shop/checkout`)}`
      : null;

  return {
    ...cart,
    // Cart lives in localStorage - hold the empty state until we've hydrated.
    isReady: mounted,
    goToCheckout,
    signInHref,
    agreedToTerms,
    setAgreedToTerms,
  };
};

export default useContainer;

"use client";

import useCart from "@/hooks/useCart";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "@/i18n/navigation";
import { useMounted } from "@mantine/hooks";
import { useLocale } from "next-intl";
import { useState } from "react";

const useContainer = () => {
  const cart = useCart();
  const mounted = useMounted();
  const router = useRouter();
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const goToCheckout = () => router.push("/shop/checkout");

  // Checkout needs an account: signed-out visitors get a button to the sign-in
  // page instead, which brings them back to checkout afterwards.
  const { isLoaded, isSignedIn } = useAuth();
  const locale = useLocale();
  const signInHref =
    isLoaded && !isSignedIn
      ? `/sign-in?redirect_url=${encodeURIComponent(`/${locale}/shop/checkout`)}`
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

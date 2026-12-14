import useBaseRequest from "@/hooks/fetching/useBaseRequest";
import { deleteFCMToken } from "@/lib/firebase/messaging";
import { appliedPromoCodesAtom, cartAtom } from "@/store/cart.store";
import { forgetFcmToken, readFcmToken } from "@/utils/auth/fcmTokenStore";
import { authUrls } from "@/utils/auth/locale";
import { signOutAndClear } from "@/utils/auth/signOut";
import { useClerk } from "@clerk/nextjs";
import { useQueryClient } from "@tanstack/react-query";
import { useSetAtom } from "jotai";
import { useLocale } from "next-intl";
import { useCallback, useState } from "react";

/**
 * Sign-out for every "Sign out" button. Besides signing out of Clerk it
 * removes this device's push token and clears cached and stored user data,
 * so the next person on a shared device sees nothing of this user.
 */
const useSignOut = () => {
  const { signOut } = useClerk();
  const { request } = useBaseRequest();
  const queryClient = useQueryClient();
  const locale = useLocale();
  const setCart = useSetAtom(cartAtom);
  const setAppliedPromoCodes = useSetAtom(appliedPromoCodesAtom);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = useCallback(async () => {
    setIsSigningOut(true);
    try {
      await signOutAndClear({
        fcmToken: readFcmToken(),
        removeFcmTokenFromApi: (token) =>
          request({
            url: "dashboard/notifications/remove-noti-token",
            method: "POST",
            data: { token },
          }),
        forgetFcmTokenOnDevice: async () => {
          forgetFcmToken();
          await deleteFCMToken();
        },
        signOutOfClerk: () => signOut(),
        clearQueryCache: () => queryClient.clear(),
        clearLocalUserData: () => {
          setCart([]);
          setAppliedPromoCodes({});
        },
        goTo: (url) => window.location.assign(url),
        afterSignOutUrl: authUrls(locale).home,
      });
    } finally {
      setIsSigningOut(false);
    }
  }, [signOut, request, queryClient, locale, setCart, setAppliedPromoCodes]);

  return { handleSignOut, isSigningOut };
};

export default useSignOut;

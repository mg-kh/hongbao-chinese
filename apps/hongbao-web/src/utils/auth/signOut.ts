export type TSignOutSteps = {
  /** This device's push token, if it registered one. */
  fcmToken: string | null;
  /** Removes the push token from the API (needs the user still signed in). */
  removeFcmTokenFromApi: (token: string) => Promise<unknown>;
  /** Deletes the push token in the browser (Firebase) and our local copy. */
  forgetFcmTokenOnDevice: () => Promise<unknown>;
  signOutOfClerk: () => Promise<unknown>;
  /** React Query cache: profile, purchases, enrollments… */
  clearQueryCache: () => void;
  /** Data saved in the browser for this user: cart and applied promo codes. */
  clearLocalUserData: () => void;
  /** Full page load, which also drops any other in-memory state. */
  goTo: (url: string) => void;
  afterSignOutUrl: string;
};

/**
 * Signs out so the next person on a shared device sees nothing of this
 * user: no push notifications, no cached API data, no cart or promo codes.
 * Cleanup failures never block the sign-out itself.
 */
export const signOutAndClear = async (steps: TSignOutSteps) => {
  if (steps.fcmToken) {
    await steps.removeFcmTokenFromApi(steps.fcmToken).catch(() => undefined);
  }
  await steps.forgetFcmTokenOnDevice().catch(() => undefined);

  await steps.signOutOfClerk();

  steps.clearQueryCache();
  steps.clearLocalUserData();
  steps.goTo(steps.afterSignOutUrl);
};

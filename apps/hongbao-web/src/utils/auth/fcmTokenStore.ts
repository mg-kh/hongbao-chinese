/**
 * The push (FCM) token this browser registered for the signed-in user, kept
 * so sign-out can remove it from the API (see signOut.ts).
 */
const KEY = "hongbao:fcm-token";

type TStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

const browserStorage = (): TStorage | null =>
  typeof window === "undefined" ? null : window.localStorage;

export const saveFcmToken = (token: string, storage = browserStorage()) =>
  storage?.setItem(KEY, token);

export const readFcmToken = (storage = browserStorage()) =>
  storage?.getItem(KEY) ?? null;

export const forgetFcmToken = (storage = browserStorage()) =>
  storage?.removeItem(KEY);

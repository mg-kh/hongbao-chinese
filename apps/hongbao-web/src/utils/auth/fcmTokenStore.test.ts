import { describe, expect, it } from "vitest";
import { forgetFcmToken, readFcmToken, saveFcmToken } from "./fcmTokenStore";

const memoryStorage = () => {
  const data = new Map<string, string>();
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
};

describe("fcmTokenStore (M5)", () => {
  it("remembers and forgets this device's push token", () => {
    const storage = memoryStorage();

    saveFcmToken("fcm-1", storage);
    expect(readFcmToken(storage)).toBe("fcm-1");

    forgetFcmToken(storage);
    expect(readFcmToken(storage)).toBeNull();
  });

  it("does nothing outside the browser", () => {
    expect(readFcmToken(null)).toBeNull();
    expect(() => saveFcmToken("x", null)).not.toThrow();
  });
});

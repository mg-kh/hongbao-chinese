import { describe, expect, it, vi } from "vitest";
import { signOutAndClear, type TSignOutSteps } from "./signOut";

const stepsWith = (over: Partial<TSignOutSteps> = {}) => {
  const calls: string[] = [];
  const steps: TSignOutSteps = {
    fcmToken: "fcm-1",
    removeFcmTokenFromApi: vi.fn(async () => calls.push("api")),
    forgetFcmTokenOnDevice: vi.fn(async () => calls.push("device")),
    signOutOfClerk: vi.fn(async () => calls.push("clerk")),
    clearQueryCache: vi.fn(() => calls.push("cache")),
    clearLocalUserData: vi.fn(() => calls.push("local")),
    goTo: vi.fn(() => calls.push("goTo")),
    afterSignOutUrl: "/en",
    ...over,
  };
  return { steps, calls };
};

describe("signOutAndClear (M5)", () => {
  it("removes the push token while still signed in, then clears everything", async () => {
    const { steps, calls } = stepsWith();

    await signOutAndClear(steps);

    expect(calls).toEqual(["api", "device", "clerk", "cache", "local", "goTo"]);
    expect(steps.removeFcmTokenFromApi).toHaveBeenCalledWith("fcm-1");
    expect(steps.goTo).toHaveBeenCalledWith("/en");
  });

  it("skips the API call when the device has no push token", async () => {
    const { steps, calls } = stepsWith({ fcmToken: null });

    await signOutAndClear(steps);

    expect(steps.removeFcmTokenFromApi).not.toHaveBeenCalled();
    expect(calls).toEqual(["device", "clerk", "cache", "local", "goTo"]);
  });

  it("still signs out and clears data when push cleanup fails", async () => {
    const { steps } = stepsWith({
      removeFcmTokenFromApi: vi.fn(async () => {
        throw new Error("offline");
      }),
      forgetFcmTokenOnDevice: vi.fn(async () => {
        throw new Error("no firebase");
      }),
    });

    await signOutAndClear(steps);

    expect(steps.signOutOfClerk).toHaveBeenCalled();
    expect(steps.clearQueryCache).toHaveBeenCalled();
    expect(steps.clearLocalUserData).toHaveBeenCalled();
  });

  it("keeps the data when Clerk sign-out fails (user is still signed in)", async () => {
    const { steps } = stepsWith({
      signOutOfClerk: vi.fn(async () => {
        throw new Error("network");
      }),
    });

    await expect(signOutAndClear(steps)).rejects.toThrow("network");
    expect(steps.clearQueryCache).not.toHaveBeenCalled();
    expect(steps.goTo).not.toHaveBeenCalled();
  });
});

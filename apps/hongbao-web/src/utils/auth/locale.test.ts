import { describe, expect, it } from "vitest";
import {
  authUrls,
  finishingSetupRedirect,
  localeFromPath,
  localizedRedirect,
  signInRedirect,
  unauthorizedRedirect,
} from "./locale";

const at = (path: string) => new URL(path, "https://hongbao.test");

describe("locale-aware redirects (L3)", () => {
  it("reads the locale from the path, defaulting to mm", () => {
    expect(localeFromPath("/en/shop")).toBe("en");
    expect(localeFromPath("/mm")).toBe("mm");
    expect(localeFromPath("/dashboard")).toBe("mm");
    expect(localeFromPath("/english")).toBe("mm");
  });

  it("sends signed-out English users to the English sign-in and back", () => {
    const url = signInRedirect(at("/en/profile/u1?tab=promo-codes"));

    expect(url.pathname).toBe("/en/sign-in");
    expect(url.searchParams.get("redirect_url")).toBe(
      "https://hongbao.test/en/profile/u1?tab=promo-codes",
    );
  });

  it("keeps the language for finishing setup, unauthorized and role homes", () => {
    const setup = finishingSetupRedirect(at("/en/shop/checkout"));
    expect(setup.pathname).toBe("/en/finishing-setup");
    expect(setup.searchParams.get("redirect_url")).toBe(
      "https://hongbao.test/en/shop/checkout",
    );

    const denied = unauthorizedRedirect(at("/en/dashboard/users"));
    expect(denied.pathname).toBe("/en/unauthorized");
    expect(denied.search).toBe("");

    expect(
      localizedRedirect(at("/en/dashboard"), "/dashboard/course-list").pathname,
    ).toBe("/en/dashboard/course-list");
  });

  it("builds Clerk URLs in the given language", () => {
    expect(authUrls("en")).toEqual({
      signIn: "/en/sign-in",
      signUp: "/en/sign-up",
      home: "/en",
    });
  });
});

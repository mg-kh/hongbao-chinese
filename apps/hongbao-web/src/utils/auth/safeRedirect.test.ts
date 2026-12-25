import { describe, expect, it } from "vitest";
import { toSafeRedirect } from "./safeRedirect";

const ORIGIN = "https://hongbao.test";

describe("toSafeRedirect", () => {
  it("keeps paths on this site", () => {
    expect(
      toSafeRedirect(`${ORIGIN}/en/shop/checkout?x=1#top`, ORIGIN, "/en"),
    ).toBe("/en/shop/checkout?x=1#top");
    expect(toSafeRedirect("/mm/profile", ORIGIN, "/mm")).toBe("/mm/profile");
  });

  it("refuses other websites and odd values", () => {
    expect(toSafeRedirect("https://evil.test/x", ORIGIN, "/en")).toBe("/en");
    expect(toSafeRedirect("//evil.test/x", ORIGIN, "/en")).toBe("/en");
    expect(toSafeRedirect(null, ORIGIN, "/en")).toBe("/en");
  });

  it("never returns to the setup page itself (no loop)", () => {
    expect(toSafeRedirect("/en/finishing-setup", ORIGIN, "/en")).toBe("/en");
  });
});

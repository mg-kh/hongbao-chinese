import { SITE_URL } from "@/constants/site";
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Signed-in areas: nothing for search engines there. Auth, cart and
      // checkout stay crawlable on purpose: they carry a noindex tag, which
      // a crawler can only see if robots.txt lets it fetch the page.
      disallow: ["/*/dashboard", "/*/profile"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}

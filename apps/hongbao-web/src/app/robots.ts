import { SITE_URL } from "@/constants/site";
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Signed-in areas: nothing for search engines there.
      disallow: ["/*/dashboard", "/*/profile", "/*/sign-in", "/*/sign-up"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}

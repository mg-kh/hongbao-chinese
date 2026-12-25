import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import {
  getJson,
  localizedAlternates,
  ogBase,
} from "@/app/[locale]/blogs/blogs.server";
import {
  CONTACT_EMAIL,
  SITE_NAME,
  SITE_URL,
  SOCIAL_LINKS,
} from "@/constants/site";
import { routing } from "@/i18n/routing";
import type { TFaqItem } from "@/app/[locale]/components/FaqSection/FaqSection";
import { cache } from "react";

/**
 * SEO for the home page: <head> metadata and schema.org JSON-LD. Copy lives
 * under `Home.Seo` in messages/*.json so each locale gets its own title and
 * description (titles <= 60 chars, descriptions ~150, so Google shows them
 * untruncated).
 */

export const homePath = (locale: string) => `/${locale}`;

/**
 * Home page FAQ: the active questions from Dashboard > General > FAQs for the
 * locale; empty when none are set or the API is unreachable. Memoized per
 * request so the section and the FAQPage JSON-LD always list the same Q&A.
 */
export const getHomeFaqs = cache(
  async (locale: string): Promise<TFaqItem[]> =>
    (await getJson<TFaqItem[]>(`faqs/${encodeURIComponent(locale)}`)) ?? [],
);

/** Generated 1200x630 share card, one per locale. */
export const homeOgImagePath = (locale: string) =>
  `/api/og/home/${encodeURIComponent(locale)}`;

const htmlLang = (locale: string) => (locale === "mm" ? "my" : locale);

export const homeMetadata = async (locale: string): Promise<Metadata> => {
  const t = await getTranslations({ locale, namespace: "Home.Seo" });
  const title = t("title");
  const description = t("description");
  const image = {
    url: homeOgImagePath(locale),
    width: 1200,
    height: 630,
    alt: t("og_image_alt"),
    type: "image/png",
  };

  return {
    // Absolute: the title already carries the brand, skip the layout template.
    title: { absolute: title },
    description,
    keywords: t("keywords")
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean),
    alternates: localizedAlternates(locale, homePath),
    openGraph: {
      type: "website",
      url: homePath(locale),
      title: t("og_title"),
      description,
      images: [image],
      ...ogBase(locale),
    },
    twitter: {
      card: "summary_large_image",
      title: t("og_title"),
      description,
      images: [{ url: image.url, alt: image.alt }],
    },
  };
};

/**
 * One @graph tying the organization, the website and this page together, so
 * search engines can build a knowledge panel / sitelinks for the brand.
 * Deliberately no aggregateRating: Google only allows review markup that is
 * backed by reviews shown on the page, and self-serving ratings on an
 * Organization are ignored or penalised.
 */
export const homeJsonLd = async (locale: string) => {
  const t = await getTranslations({ locale, namespace: "Home.Seo" });
  const faqs = await getHomeFaqs(locale);
  const pageUrl = `${SITE_URL}${homePath(locale)}`;
  const orgId = `${SITE_URL}/#organization`;
  const websiteId = `${SITE_URL}/#website`;
  const logoUrl = `${SITE_URL}/icons/icon-512.png`;
  const sameAs = Object.values(SOCIAL_LINKS).filter(Boolean);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "EducationalOrganization",
        "@id": orgId,
        name: SITE_NAME,
        alternateName: "Hong Bao",
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          "@id": `${SITE_URL}/#logo`,
          url: logoUrl,
          width: 512,
          height: 512,
          caption: SITE_NAME,
        },
        image: { "@id": `${SITE_URL}/#logo` },
        description: t("description"),
        ...(sameAs.length ? { sameAs } : {}),
        ...(CONTACT_EMAIL
          ? {
              email: CONTACT_EMAIL,
              contactPoint: {
                "@type": "ContactPoint",
                contactType: "customer support",
                email: CONTACT_EMAIL,
                availableLanguage: ["Burmese", "English", "Chinese"],
              },
            }
          : {}),
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: SITE_URL,
        name: SITE_NAME,
        alternateName: "Hong Bao",
        publisher: { "@id": orgId },
        inLanguage: routing.locales.map(htmlLang),
      },
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: t("title"),
        description: t("description"),
        inLanguage: htmlLang(locale),
        isPartOf: { "@id": websiteId },
        about: { "@id": orgId },
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: `${SITE_URL}${homeOgImagePath(locale)}`,
          width: 1200,
          height: 630,
        },
      },
      // Mirrors the FAQ section rendered on this page, question for question;
      // left out with the section when no FAQs are set (FAQPage needs one).
      ...(faqs.length
        ? [
            {
              "@type": "FAQPage",
              "@id": `${pageUrl}#faq`,
              url: pageUrl,
              inLanguage: htmlLang(locale),
              isPartOf: { "@id": `${pageUrl}#webpage` },
              mainEntity: faqs.map((faq) => ({
                "@type": "Question",
                name: faq.question,
                acceptedAnswer: {
                  "@type": "Answer",
                  text: faq.answer,
                },
              })),
            },
          ]
        : []),
    ],
  };
};

/** JSON.stringify with `<` escaped, so no string can close the script tag. */
export const serializeJsonLd = (data: unknown) =>
  JSON.stringify(data).replace(/</g, "\\u003c");

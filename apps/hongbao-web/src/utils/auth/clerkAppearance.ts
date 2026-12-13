import type { ClerkProvider } from "@clerk/nextjs";
import type { ComponentProps } from "react";

type Appearance = NonNullable<
  ComponentProps<typeof ClerkProvider>["appearance"]
>;

const RUBY_GRADIENT =
  "linear-gradient(90deg, var(--mantine-color-hongbao-red-5), var(--mantine-color-hongbao-maroon-4))";

/** Primary button on hover / focus: keep the gradient, just brighten it. */
const BUTTON_PRIMARY_ACTIVE = {
  background: RUBY_GRADIENT,
  filter: "brightness(1.07)",
};

/**
 * Clerk components in the Hong Bao look. Colors point at the app's CSS
 * variables (globals.css), so they follow the light / "lamplight" dark
 * scheme without a separate dark theme.
 */
export const clerkAppearance: Appearance = {
  variables: {
    colorPrimary: "#D91E26", // hongbao-red-6
    colorDanger: "#D91E26",
    colorBackground: "var(--hb-surface)",
    colorForeground: "var(--hb-text)",
    colorMutedForeground: "var(--hb-text-soft)",
    colorNeutral: "var(--hb-text)",
    colorInput: "var(--hb-surface)",
    colorInputForeground: "var(--hb-text)",
    fontFamily: "inherit",
    borderRadius: "12px",
  },
  options: {
    logoPlacement: "none",
    socialButtonsVariant: "blockButton",
  },
  elements: {
    rootBox: { width: "100%", maxWidth: 440 },
    cardBox: {
      width: "100%",
      borderRadius: 24,
      border: "1px solid var(--mantine-color-default-border)",
      boxShadow:
        "0 1px 2px rgba(60, 20, 20, 0.04), 0 24px 48px -24px rgba(122, 31, 31, 0.25)",
    },
    card: { boxShadow: "none", padding: "36px 32px 28px" },
    headerTitle: { fontSize: 24, fontWeight: 700 },
    headerSubtitle: { fontSize: 14 },
    socialButtonsBlockButton: {
      height: 44,
      borderRadius: 15,
      border: "1px solid var(--mantine-color-default-border)",
      boxShadow: "none",
    },
    formFieldInput: {
      height: 44,
      borderRadius: 12,
      boxShadow: "none",
      border: "1px solid var(--mantine-color-default-border)",
      "&:focus": {
        borderColor: "var(--mantine-color-hongbao-red-5)",
        boxShadow: "0 0 0 3px rgba(245, 34, 45, 0.15)",
      },
    },
    formFieldLabel: { fontWeight: 600 },
    formButtonPrimary: {
      height: 44,
      borderRadius: 15,
      border: "none",
      background: RUBY_GRADIENT,
      boxShadow: "0 10px 20px -10px rgba(217, 30, 38, 0.6)",
      fontSize: 15,
      fontWeight: 600,
      textTransform: "none",
      // One pseudo-class per key: Clerk flags a selector list
      // ("&:hover, &:focus") as structural CSS that may break on updates.
      "&:hover": BUTTON_PRIMARY_ACTIVE,
      "&:focus": BUTTON_PRIMARY_ACTIVE,
    },
    footer: { background: "var(--hb-tint-cream)" },
    footerActionLink: {
      color: "var(--hb-accent-text)",
      fontWeight: 600,
      "&:hover": { color: "var(--hb-accent-strong)" },
    },
    formFieldAction: { color: "var(--hb-accent-text)" },
    identityPreviewEditButton: { color: "var(--hb-accent-text)" },
  },
};

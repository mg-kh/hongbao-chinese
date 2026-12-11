import {
  ArticleIcon,
  GameControllerIcon,
  HouseSimpleIcon,
  ShieldCheckIcon,
  StorefrontIcon,
} from "@phosphor-icons/react/dist/ssr";
import { TBottomNavItem } from "@/components/Navbar/MobileBottomNav/MobileBottomNav";

/**
 * Bottom-bar destinations for the public (signed-out) site. Mirrors the
 * header's primary nav, which collapses behind the burger on mobile.
 *
 * Defined once and shared by every public page so the bar can't drift out of
 * sync between them. Icons come from the `/ssr` build so this module is safe
 * to import from server and client components alike.
 */
export const publicBottomNavItems: TBottomNavItem[] = [
  {
    labelKey: "home",
    href: "/",
    icon: <HouseSimpleIcon size={20} weight="fill" />,
  },
  {
    labelKey: "shop",
    href: "/shop",
    match: ["shop", "course-detail", "flashcard-detail", "mock-test-detail"],
    icon: <StorefrontIcon size={20} weight="fill" />,
  },
  {
    labelKey: "blogs",
    href: "/blogs",
    match: "blogs",
    icon: <ArticleIcon size={20} weight="fill" />,
  },
  {
    labelKey: "games",
    href: "/games",
    match: "games",
    icon: <GameControllerIcon size={20} weight="fill" />,
  },
  {
    labelKey: "privacy",
    href: "/privacy-policy",
    match: "privacy-policy",
    icon: <ShieldCheckIcon size={20} weight="fill" />,
  },
];

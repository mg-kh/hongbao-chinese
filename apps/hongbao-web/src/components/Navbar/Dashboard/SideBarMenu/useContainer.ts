import { canAccessSection } from "@/constants/dashboardAccess";
import { useAuth } from "@clerk/nextjs";
import { compact, includes, max, split, startsWith } from "lodash";
import { useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import { useEffect, useState } from "react";
import { getSidebarSections } from "@/components/Navbar/Dashboard/SideBarMenu/sidebarSections";
import {
  isLinkGroup,
  type NavItem,
  type NavLink,
  type NavLinkGroup,
} from "@/components/Navbar/Dashboard/SideBarMenu/types/sideBarMenu.type";

const flattenLinks = (items: NavItem[]): NavLink[] =>
  items.flatMap((item) => (isLinkGroup(item) ? item.links : [item]));

/**
 * The path a link "owns". Normally its href; with `segment`, the href cut
 * after that segment, so e.g. Purchases (href .../purchases/approved) also
 * owns .../purchases/pending-approved and .../purchases/:id.
 */
const linkBasePath = (link: NavLink) => {
  if (!link.segment) return link.href;
  const hrefSegments = compact(split(link.href, "/"));
  const index = hrefSegments.indexOf(link.segment);
  if (index === -1) return link.href;
  return `/${hrefSegments.slice(0, index + 1).join("/")}`;
};

const useContainer = () => {
  const t = useTranslations();
  // locale-free path, e.g. /dashboard/users/123
  const path = usePathname();
  const segments = split(path, "/");

  const { sessionClaims } = useAuth();
  const role = sessionClaims?.metadata?.role;

  // only show sections the role may open; proxy.ts blocks the routes too
  const sections = getSidebarSections(t).filter((section) =>
    canAccessSection(role, section.id),
  );

  const allLinks = sections.flatMap((section) => flattenLinks(section.links));

  // longest-prefix match: a link stays active on every route nested under
  // its base path (e.g. "All Users" on /dashboard/users/:id), and when two
  // links both contain the route the more specific one wins (Purchases over
  // All Users on /dashboard/users/purchases/...)
  const matchLength = (link: NavLink) => {
    const base = linkBasePath(link);
    if (link.exact) return path === base ? base.length : -1;
    return path === base || startsWith(path, `${base}/`) ? base.length : -1;
  };

  const bestMatch = max(allLinks.map(matchLength)) ?? -1;

  const isLinkActive = (link: NavLink) =>
    bestMatch >= 0 && matchLength(link) === bestMatch;

  const routeSectionId =
    sections.find(
      (section) =>
        flattenLinks(section.links).some(isLinkActive) ||
        (section.segment && includes(segments, section.segment)),
    )?.id ?? sections[0]?.id;

  const [activeId, setActiveId] = useState(routeSectionId);

  useEffect(() => {
    setActiveId(routeSectionId);
  }, [routeSectionId]);

  const activeSection =
    sections.find((section) => section.id === activeId) ?? sections[0];

  // cluster consecutive ungrouped links into one unlabeled block so they
  // render as a plain list instead of one wrapper per link
  const linkGroups = (activeSection?.links ?? []).reduce<NavLinkGroup[]>(
    (groups, item) => {
      if (isLinkGroup(item)) {
        groups.push(item);
        return groups;
      }
      const lastGroup = groups[groups.length - 1];
      if (lastGroup && !lastGroup.group) {
        lastGroup.links.push(item);
      } else {
        groups.push({ group: "", links: [item] });
      }
      return groups;
    },
    [],
  );

  return {
    sections,
    activeId,
    setActiveId,
    activeSection,
    linkGroups,
    isLinkActive,
  };
};

export default useContainer;

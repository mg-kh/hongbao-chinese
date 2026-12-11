import type { DashboardSectionId } from "@/constants/dashboardAccess";
import type { IconProps } from "@tabler/icons-react";
import type { ComponentType } from "react";

export type NavLink = {
  label: string;
  href: string;
  /**
   * Links stay active on routes nested under their href. Set `segment` when
   * the href points below the path the link owns: the link then owns the
   * href up to and including this segment.
   */
  segment?: string;
  /** active only on its exact href (for a root link like /dashboard) */
  exact?: boolean;
};

/** a labeled cluster of links, written once instead of per-link */
export type NavLinkGroup = {
  group: string;
  links: NavLink[];
};

export type NavItem = NavLink | NavLinkGroup;

export const isLinkGroup = (item: NavItem): item is NavLinkGroup =>
  "links" in item;

export type NavSection = {
  /** also the key into DASHBOARD_ACCESS, which decides who sees it */
  id: DashboardSectionId;
  label: string;
  icon: ComponentType<IconProps>;
  /** path segment that maps a route to this section */
  segment?: string;
  links: NavItem[];
};

import type { TRole } from "@/types/roles";
import { COURSE_LIST, DASHBOARD } from "@/constants/DashboardRoutes";

/**
 * Single source of truth for which roles can use which dashboard section.
 * Read by the sidebar (to hide sections) and by proxy.ts (to block routes),
 * so keep them in step by editing only this file.
 */
export type DashboardSectionId =
  | "dashboard"
  | "users"
  | "assets"
  | "promotion"
  | "general"
  | "tools";

type SectionAccess = {
  roles: TRole[];
  /** route patterns after the locale prefix, e.g. "/dashboard/users/..." */
  paths: RegExp[];
};

export const DASHBOARD_ACCESS: Record<DashboardSectionId, SectionAccess> = {
  dashboard: {
    roles: ["ADMIN"],
    paths: [/^\/dashboard\/?$/, /^\/dashboard\/revenue(\/|$)/],
  },
  users: { roles: ["ADMIN"], paths: [/^\/dashboard\/users(\/|$)/] },
  assets: {
    roles: ["ADMIN", "TEACHER"],
    paths: [/^\/dashboard\/assets(\/|$)/],
  },
  promotion: {
    roles: ["ADMIN"],
    paths: [/^\/dashboard\/(promotion|pricing)(\/|$)/],
  },
  general: { roles: ["ADMIN"], paths: [/^\/dashboard\/general(\/|$)/] },
  tools: {
    roles: ["ADMIN", "TEACHER"],
    paths: [/^\/dashboard\/create-hanzi-grid(\/|$)/],
  },
};

// roles arrive as plain strings from cookies/claims, so accept any string
type MaybeRole = TRole | (string & {}) | undefined | null;

export const canAccessSection = (
  role: MaybeRole,
  sectionId: DashboardSectionId,
) => !!role && DASHBOARD_ACCESS[sectionId].roles.includes(role as TRole);

/** dashboard paths (without locale) the role may open */
export const getDashboardPaths = (role: TRole): RegExp[] =>
  Object.values(DASHBOARD_ACCESS)
    .filter((section) => section.roles.includes(role))
    .flatMap((section) => section.paths);

export const hasDashboardAccess = (role: MaybeRole) =>
  !!role && getDashboardPaths(role as TRole).length > 0;

/** where "/dashboard" should land for a role that can't see the overview */
export const getDashboardHome = (role: MaybeRole) =>
  canAccessSection(role, "dashboard")
    ? DASHBOARD
    : canAccessSection(role, "assets")
      ? COURSE_LIST
      : null;

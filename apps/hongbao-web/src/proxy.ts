import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { isUndefined } from "lodash";
import createIntlMiddleware from "next-intl/middleware";
import { NextResponse } from "next/server";
import {
  getDashboardHome,
  getDashboardPaths,
} from "@/constants/dashboardAccess";
import { routing } from "@/i18n/routing";
import { TRole } from "@/types/roles";
import {
  finishingSetupRedirect,
  localizedRedirect,
  signInRedirect,
  unauthorizedRedirect,
} from "@/utils/auth/locale";

// 🌐 public routes (WITH locale!)
const isPublicRoute = createRouteMatcher([
  "/",
  "/(en|mm)",
  "/(en|mm)/unauthorized",
  "/(en|mm)/course-detail(.*)",
  "/(en|mm)/mock-test-detail(.*)",
  "/(en|mm)/flashcard-detail(.*)",
  "/(en|mm)/shop(.*)",
  "/(en|mm)/plans(.*)",
  "/(en|mm)/blogs(.*)",
  "/(en|mm)/reels(.*)",
  "/(en|mm)/games(.*)",
  "/(en|mm)/privacy-policy(.*)",
  "/(en|mm)/how-it-works(.*)",
  "/(en|mm)/sign-in(.*)",
  "/(en|mm)/sign-up(.*)",
]);

// 🔐 role routes
const LOCALE_PREFIX = /^\/(en|mm)(?=\/|$)/;
const PROFILE_ROUTE = /^\/((en|mm)\/)?profile/;
// Checkout sits under the public /shop, but placing an order needs an
// account: signed-out visitors are sent to sign in and brought back.
const CHECKOUT_ROUTE = /^\/((en|mm)\/)?shop\/checkout(\/|$)/;
// Signed in, but the session has no role yet (e.g. right after sign-up,
// before Clerk's next token refresh). This page sets the account up and
// sends the user back to where they were going.
const FINISHING_SETUP_ROUTE = /^\/((en|mm)\/)?finishing-setup\/?$/;

// Dashboard access per role comes from constants/dashboardAccess.ts (shared
// with the sidebar). Keep in step with the API's @Roles.
const isRouteAllowed = (role: TRole, pathname: string) => {
  // ADMIN can access every route
  if (role === "ADMIN") return true;
  if (PROFILE_ROUTE.test(pathname)) return true;
  if (CHECKOUT_ROUTE.test(pathname)) return true;
  const path = pathname.replace(LOCALE_PREFIX, "") || "/";
  return getDashboardPaths(role).some((route) => route.test(path));
};

const DASHBOARD_ROOT = /^\/(en|mm)\/dashboard\/?$/;

const handleI18nRouting = createIntlMiddleware({
  locales: routing.locales,
  defaultLocale: routing.defaultLocale,
});

export default clerkMiddleware(
  async (auth, req) => {
    const pathname = req.nextUrl.pathname;
    const intlResponse = handleI18nRouting(req);

    const isCheckout = CHECKOUT_ROUTE.test(pathname);

    if (isPublicRoute(req) && !isCheckout) {
      return intlResponse;
    }

    // Every redirect below keeps the language of the requested page.
    const requestUrl = req.nextUrl;

    let role: TRole | undefined;
    try {
      const { sessionClaims } = await auth.protect();
      role = sessionClaims?.metadata?.role;
    } catch {
      // Signed out: sign in (same language), then come back here.
      return NextResponse.redirect(signInRedirect(requestUrl));
    }

    // Any signed-in user may open the setup page, with or without a role.
    if (FINISHING_SETUP_ROUTE.test(pathname)) {
      return intlResponse;
    }

    if (isUndefined(role)) {
      // Signed in, so don't send them to sign-in: finish setting up the
      // account, then come back here.
      return NextResponse.redirect(finishingSetupRedirect(requestUrl));
    }

    if (!isRouteAllowed(role, pathname)) {
      // roles without the overview (e.g. TEACHER) land on their own home
      const home = getDashboardHome(role);
      if (DASHBOARD_ROOT.test(pathname) && home) {
        return NextResponse.redirect(localizedRedirect(requestUrl, home));
      }
      return NextResponse.redirect(unauthorizedRedirect(requestUrl));
    }

    return intlResponse;
  },
  { debug: false },
);

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};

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

// type TUser = {
//   id: string;
//   name: string;
//   clerkId: string;
//   email: string;
//   role: TRole;
//   createdAt: string;
// };

// 🌐 public routes (WITH locale!)
const isPublicRoute = createRouteMatcher([
  "/",
  "/(en|mm)",
  "/(en|mm)/unauthorized",
  "/(en|mm)/course-detail(.*)",
  "/(en|mm)/mock-test-detail(.*)",
  "/(en|mm)/flashcard-detail(.*)",
  "/(en|mm)/shop(.*)",
  "/(en|mm)/blogs(.*)",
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
    const defaultLocale = "mm";
    const pathname = req.nextUrl.pathname;
    const intlResponse = handleI18nRouting(req);

    const isCheckout = CHECKOUT_ROUTE.test(pathname);

    if (isPublicRoute(req) && !isCheckout) {
      return intlResponse;
    }

    try {
      const { sessionClaims } = await auth.protect();
      const role = sessionClaims?.metadata?.role;
      if (isUndefined(role)) {
        return NextResponse.redirect(
          new URL(`/${defaultLocale}/sign-in`, req.url),
        );
      }

      // 🔐 3. Protected route
      if (!isRouteAllowed(role, pathname)) {
        // roles without the overview (e.g. TEACHER) land on their own home
        const home = getDashboardHome(role);
        if (DASHBOARD_ROOT.test(pathname) && home) {
          const locale = pathname.split("/")[1];
          return NextResponse.redirect(new URL(`/${locale}${home}`, req.url));
        }

        return NextResponse.redirect(
          new URL(`/${defaultLocale}/unauthorized`, req.url),
        );
      }

      return intlResponse;
    } catch (error) {
      if (isPublicRoute(req) && !isCheckout) {
        return intlResponse;
      }
      if (isCheckout) {
        // sign in in the same language, then come back to checkout
        const locale = pathname.match(LOCALE_PREFIX)?.[1] ?? defaultLocale;
        const signIn = new URL(`/${locale}/sign-in`, req.url);
        signIn.searchParams.set("redirect_url", req.nextUrl.href);
        return NextResponse.redirect(signIn);
      }
      return NextResponse.redirect(
        new URL(`/${defaultLocale}/sign-in`, req.url),
      );
    }
  },
  { debug: false },
);

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)", "/([\\w-]+)?/users/(.+)"],
};

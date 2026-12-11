"use client";

import { usePathname } from "@/i18n/navigation";
import { castArray, compact, includes, split } from "lodash";

/**
 * Returns a checker for nav items. Each `match` is either
 * - "/"            - active only on the home page,
 * - a full path    - active on that exact path, or
 * - a bare segment - active whenever the URL contains that segment, so the
 *                    item stays lit on nested routes (e.g. "shop" also covers
 *                    /shop/cart and /shop/checkout).
 * Pass an array to light one item for several route families, e.g. a
 * parent item that also owns detail pages living outside its own path.
 */
export const useActiveRoute = () => {
  const pathname = usePathname();
  const segments = compact(split(pathname, "/"));

  return (match: string | readonly string[]) =>
    castArray(match).some((m) => {
      if (m === "/") return pathname === "/";
      return pathname === m || includes(segments, m);
    });
};

import useApiQuery from "@/hooks/fetching/useApiQuery";
import { useAuth } from "@clerk/nextjs";
import { useCallback, useMemo } from "react";

export const LIFETIME_LOCKED_PRODUCTS_KEY = "lifetime-locked-products";

/** Why a product can't be ordered again: owned for life, or in an order awaiting approval. */
export type TLifetimeLock = "owned" | "pending";

type TLifetimeLockedRes = { owned: string[]; pending: string[] };

/**
 * Lifetime products the signed-in user can't order again
 * (`purchase/lifetime-locked-products`): ones they already own for life and
 * ones in an order an admin hasn't reviewed yet. The API rejects them too.
 */
const useLifetimeLockedProducts = () => {
  const { isSignedIn } = useAuth();
  const { data } = useApiQuery<
    { data: TLifetimeLockedRes },
    TLifetimeLockedRes
  >({
    url: "purchase/lifetime-locked-products",
    key: [LIFETIME_LOCKED_PRODUCTS_KEY],
    enabled: !!isSignedIn,
    select: (res) => res?.data ?? { owned: [], pending: [] },
  });

  const locks = useMemo(() => {
    const map = new Map<string, TLifetimeLock>();
    if (!isSignedIn || !data) return map;
    data.pending.forEach((id) => map.set(id, "pending"));
    data.owned.forEach((id) => map.set(id, "owned"));
    return map;
  }, [data, isSignedIn]);

  const getLifetimeLock = useCallback(
    (id: string): TLifetimeLock | null => locks.get(id) ?? null,
    [locks],
  );

  return { getLifetimeLock };
};

export default useLifetimeLockedProducts;

"use client";

import useMutationQuery from "@/hooks/fetching/useMutationQuery";
import useLifetimeLockedProducts, {
  TLifetimeLock,
} from "@/hooks/global-data-fetching/useLifetimeLockedProducts";
import {
  appliedPromoCodesAtom,
  cartAtom,
  cartBumpAtom,
  cartDiscountTotalAtom,
  cartSubtotalAtom,
} from "@/store/cart.store";
import {
  getPromoCodeDiscount,
  TAppliedPromoCode,
} from "@/app/[locale]/shop/types/promo-code.type";
import {
  clampMonths,
  SHOP_DEFAULT_MONTHS,
  ShopProductType,
  TShopProduct,
} from "@/app/[locale]/shop/types/shop.type";
import { TErrorOptions } from "@/types/general.type";
import { getUnitPrice } from "@/app/[locale]/shop/utils/productPricing";
import { showErrorNoti } from "@/utils/notifications-helper";
import { AxiosError } from "axios";
import { useAtom, useAtomValue } from "jotai";
import { useTranslations } from "next-intl";
import { useCallback, useMemo } from "react";

/** Lifetime products (flashcard decks) are a single unit, never months. */
const monthsFor = (product: TShopProduct, months: number) =>
  product.lifetime ? 1 : clampMonths(months);

/** `Cart` message explaining why a lifetime-locked product can't be added. */
export const LOCK_ERROR_KEY: Record<
  TLifetimeLock,
  "awaiting_approval_error" | "already_owned_error"
> = {
  pending: "awaiting_approval_error",
  owned: "already_owned_error",
};

export type TItemPromo = { promo: TAppliedPromoCode; discount: number };

type TApplyPromoCodePayload = {
  code: string;
  courseId?: string;
  mockTestId?: string;
  flashcardId?: string;
};

/** Which `promo-code/apply` field carries the product id for each product type. */
const PROMO_CODE_PRODUCT_KEY: Record<
  ShopProductType,
  "courseId" | "mockTestId" | "flashcardId"
> = {
  course: "courseId",
  "mock-test": "mockTestId",
  flashcard: "flashcardId",
};
type TApplyPromoCodeResponse = { data: TAppliedPromoCode };

/**
 * The single entry point for cart reads and writes. Wraps the jotai atoms in
 * `src/store/cart.store.ts` so components never touch storage directly.
 */
const useCart = () => {
  const t = useTranslations("Cart.Promo");
  const tCart = useTranslations("Cart");
  const { getLifetimeLock } = useLifetimeLockedProducts();
  const [items, setItems] = useAtom(cartAtom);
  const [appliedPromoCodes, setAppliedPromoCodes] = useAtom(
    appliedPromoCodesAtom,
  );
  const subtotal = useAtomValue(cartSubtotalAtom);
  const discountTotal = useAtomValue(cartDiscountTotalAtom);
  const [bump, setBump] = useAtom(cartBumpAtom);

  const { mutateAsync: applyPromoCode, isPending: isApplyingPromo } =
    useMutationQuery<TApplyPromoCodeResponse, TApplyPromoCodePayload>({
      url: "promo-code/apply",
    });

  const { mutate: removePromoCode, isPending: isRemovingPromo } =
    useMutationQuery<unknown, TApplyPromoCodePayload>({
      url: "promo-code/apply",
      method: "delete",
    });

  const bumpCart = useCallback(() => setBump((n) => n + 1), [setBump]);

  /** Applied promo code + resulting discount for each item that has one, keyed by product id. */
  const itemPromos = useMemo(() => {
    const map: Record<string, TItemPromo> = {};
    items.forEach(({ product, months }) => {
      if (product.isFree) return;
      const promoCode = appliedPromoCodes[product.id];
      if (!promoCode) return;
      const m = months ?? 1;
      const lineSubtotal = getUnitPrice(product) * m;
      map[product.id] = {
        promo: promoCode,
        discount: getPromoCodeDiscount(promoCode, lineSubtotal),
      };
    });
    return map;
  }, [items, appliedPromoCodes]);

  const promoTotal = useMemo(
    () => Object.values(itemPromos).reduce((sum, p) => sum + p.discount, 0),
    [itemPromos],
  );

  const total = Math.max(subtotal - promoTotal, 0);

  const isInCart = useCallback(
    (id: string) => items.some((i) => i.product.id === id),
    [items],
  );

  /**
   * A lifetime product the user already owns, or has in an order awaiting
   * approval, can't be ordered again; tells the user why and returns true.
   */
  const blockIfLifetimeLocked = useCallback(
    (product: TShopProduct) => {
      const lock = getLifetimeLock(product.id);
      if (!lock) return false;
      showErrorNoti(tCart(LOCK_ERROR_KEY[lock], { title: product.title }));
      return true;
    },
    [getLifetimeLock, tCart],
  );

  /** Adds `product` unless it's lifetime-locked; returns whether it's in the cart. */
  const addItem = useCallback(
    (product: TShopProduct, months: number = SHOP_DEFAULT_MONTHS) => {
      const exists = items.some((i) => i.product.id === product.id);
      if (!exists && blockIfLifetimeLocked(product)) return false;
      setItems((prev) =>
        exists
          ? prev
          : [...prev, { product, months: monthsFor(product, months) }],
      );
      if (!exists) bumpCart();
      return true;
    },
    [items, setItems, bumpCart, blockIfLifetimeLocked],
  );

  const removeItem = useCallback(
    (id: string) => {
      setItems((prev) => prev.filter((i) => i.product.id !== id));
      setAppliedPromoCodes((prev) => {
        if (!(id in prev)) return prev;
        const next = { ...prev };
        delete next[id];
        return next;
      });
    },
    [setItems, setAppliedPromoCodes],
  );

  const toggleItem = useCallback(
    (product: TShopProduct, months: number = SHOP_DEFAULT_MONTHS) => {
      const exists = items.some((i) => i.product.id === product.id);
      if (!exists && blockIfLifetimeLocked(product)) return;
      setItems((prev) =>
        exists
          ? prev.filter((i) => i.product.id !== product.id)
          : [...prev, { product, months: monthsFor(product, months) }],
      );
      if (!exists) bumpCart();
    },
    [items, setItems, bumpCart, blockIfLifetimeLocked],
  );

  /** Update the access duration (1-12 months) for a line already in the cart. */
  const setItemMonths = useCallback(
    (id: string, months: number) => {
      setItems((prev) =>
        prev.map((i) =>
          i.product.id === id
            ? { ...i, months: monthsFor(i.product, months) }
            : i,
        ),
      );
    },
    [setItems],
  );

  /**
   * Validates `input` against the `promo-code/apply` endpoint for a single cart
   * line (`id` is the product id; its type picks the payload field). Stores the returned promo code and
   * returns `{ ok: true }` on success, `{ ok: false, error }` otherwise.
   */
  const applyItemPromo = useCallback(
    async (id: string, input: string) => {
      const code = input.trim();
      if (!code) {
        return { ok: false as const, error: t("enter_code") };
      }
      const type = items.find((i) => i.product.id === id)?.product.type;
      try {
        const res = await applyPromoCode({
          code,
          [PROMO_CODE_PRODUCT_KEY[type ?? "course"]]: id,
        });
        setAppliedPromoCodes((prev) => ({ ...prev, [id]: res.data }));
        return { ok: true as const, promo: res.data };
      } catch (e) {
        const apiError = e as AxiosError<TErrorOptions>;
        return {
          ok: false as const,
          error: apiError.response?.data?.message || t("invalid_code"),
        };
      }
    },
    [applyPromoCode, items, setAppliedPromoCodes, t],
  );

  /**
   * Releases the promo code applied to a cart line via the `promo-code/apply`
   * endpoint (same payload as applying, called with DELETE) and clears it
   * from state once the backend confirms.
   */
  const removeItemPromo = useCallback(
    (id: string) => {
      const promoCode = appliedPromoCodes[id];
      if (!promoCode) return;
      const type = items.find((i) => i.product.id === id)?.product.type;
      removePromoCode(
        {
          code: promoCode.code,
          [PROMO_CODE_PRODUCT_KEY[type ?? "course"]]: id,
        },
        {
          onSuccess: () => {
            setAppliedPromoCodes((prev) => {
              if (!(id in prev)) return prev;
              const next = { ...prev };
              delete next[id];
              return next;
            });
          },
          onError: (e) => {
            const apiError = e as AxiosError<TErrorOptions>;
            showErrorNoti(apiError.response?.data?.message);
          },
        },
      );
    },
    [appliedPromoCodes, items, removePromoCode, setAppliedPromoCodes],
  );

  const getItemPromo = useCallback(
    (id: string): TItemPromo | null => itemPromos[id] ?? null,
    [itemPromos],
  );

  const clearCart = useCallback(() => {
    setItems([]);
    setAppliedPromoCodes({});
  }, [setItems, setAppliedPromoCodes]);

  return {
    items,
    count: items.length,
    bump,
    subtotal,
    discountTotal,
    promoTotal,
    getItemPromo,
    applyItemPromo,
    removeItemPromo,
    isApplyingPromo,
    isRemovingPromo,
    total,
    isInCart,
    getLifetimeLock,
    addItem,
    removeItem,
    toggleItem,
    setItemMonths,
    clearCart,
  };
};

export default useCart;

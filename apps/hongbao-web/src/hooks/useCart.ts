"use client";

import useMutationQuery from "@/hooks/fetching/useMutationQuery";
import useLifetimeLockedProducts, {
  TLifetimeLock,
} from "@/hooks/global-data-fetching/useLifetimeLockedProducts";
import {
  appliedCouponsAtom,
  cartAtom,
  cartBumpAtom,
  cartDiscountTotalAtom,
  cartSubtotalAtom,
} from "@/store/cart.store";
import {
  getCouponDiscount,
  TAppliedCoupon,
} from "@/app/[locale]/shop/types/coupon.type";
import {
  clampMonths,
  SHOP_DEFAULT_MONTHS,
  ShopProductType,
  TShopProduct,
} from "@/app/[locale]/shop/types/shop.type";
import { TErrorOptions } from "@/types/general.type";
import calculateDiscountPrice from "@/utils/calculateDiscountPrice";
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

export type TItemPromo = { promo: TAppliedCoupon; discount: number };

type TApplyCouponPayload = {
  code: string;
  courseId?: string;
  mockTestId?: string;
  flashcardId?: string;
};

/** Which `coupon/apply` field carries the product id for each product type. */
const COUPON_PRODUCT_KEY: Record<
  ShopProductType,
  "courseId" | "mockTestId" | "flashcardId"
> = {
  course: "courseId",
  "mock-test": "mockTestId",
  flashcard: "flashcardId",
};
type TApplyCouponResponse = { data: TAppliedCoupon };

/**
 * The single entry point for cart reads and writes. Wraps the jotai atoms in
 * `src/store/cart.store.ts` so components never touch storage directly.
 */
const useCart = () => {
  const t = useTranslations("Cart.Promo");
  const tCart = useTranslations("Cart");
  const { getLifetimeLock } = useLifetimeLockedProducts();
  const [items, setItems] = useAtom(cartAtom);
  const [appliedCoupons, setAppliedCoupons] = useAtom(appliedCouponsAtom);
  const subtotal = useAtomValue(cartSubtotalAtom);
  const discountTotal = useAtomValue(cartDiscountTotalAtom);
  const [bump, setBump] = useAtom(cartBumpAtom);

  const { mutateAsync: applyCoupon, isPending: isApplyingPromo } =
    useMutationQuery<TApplyCouponResponse, TApplyCouponPayload>({
      url: "coupon/apply",
    });

  const { mutate: removeCoupon, isPending: isRemovingPromo } = useMutationQuery<
    unknown,
    TApplyCouponPayload
  >({
    url: "coupon/apply",
    method: "delete",
  });

  const bumpCart = useCallback(() => setBump((n) => n + 1), [setBump]);

  /** Applied coupon + resulting discount for each item that has one, keyed by product id. */
  const itemPromos = useMemo(() => {
    const map: Record<string, TItemPromo> = {};
    items.forEach(({ product, months }) => {
      if (product.isFree) return;
      const coupon = appliedCoupons[product.id];
      if (!coupon) return;
      const m = months ?? 1;
      const lineSubtotal =
        calculateDiscountPrice(product.price, product.discount) * m;
      map[product.id] = {
        promo: coupon,
        discount: getCouponDiscount(coupon, lineSubtotal),
      };
    });
    return map;
  }, [items, appliedCoupons]);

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
      setAppliedCoupons((prev) => {
        if (!(id in prev)) return prev;
        const next = { ...prev };
        delete next[id];
        return next;
      });
    },
    [setItems, setAppliedCoupons],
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
   * Validates `input` against the `coupon/apply` endpoint for a single cart
   * line (`id` is the product id; its type picks the payload field). Stores the returned coupon and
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
        const res = await applyCoupon({
          code,
          [COUPON_PRODUCT_KEY[type ?? "course"]]: id,
        });
        setAppliedCoupons((prev) => ({ ...prev, [id]: res.data }));
        return { ok: true as const, promo: res.data };
      } catch (e) {
        const apiError = e as AxiosError<TErrorOptions>;
        return {
          ok: false as const,
          error: apiError.response?.data?.message || t("invalid_code"),
        };
      }
    },
    [applyCoupon, items, setAppliedCoupons, t],
  );

  /**
   * Releases the coupon applied to a cart line via the `coupon/apply`
   * endpoint (same payload as applying, called with DELETE) and clears it
   * from state once the backend confirms.
   */
  const removeItemPromo = useCallback(
    (id: string) => {
      const coupon = appliedCoupons[id];
      if (!coupon) return;
      const type = items.find((i) => i.product.id === id)?.product.type;
      removeCoupon(
        { code: coupon.code, [COUPON_PRODUCT_KEY[type ?? "course"]]: id },
        {
          onSuccess: () => {
            setAppliedCoupons((prev) => {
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
    [appliedCoupons, items, removeCoupon, setAppliedCoupons],
  );

  const getItemPromo = useCallback(
    (id: string): TItemPromo | null => itemPromos[id] ?? null,
    [itemPromos],
  );

  const clearCart = useCallback(() => {
    setItems([]);
    setAppliedCoupons({});
  }, [setItems, setAppliedCoupons]);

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

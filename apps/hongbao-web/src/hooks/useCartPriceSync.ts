"use client";

import { cartAtom } from "@/store/cart.store";
import { useSetAtom } from "jotai";
import { useEffect } from "react";
import useShopProducts from "@/app/[locale]/shop/hooks/useShopProducts";
import type { TShopProduct } from "@/app/[locale]/shop/types/shop.type";

/** Fields that can change while a product sits in the cart. */
const priceChanged = (a: TShopProduct, b: TShopProduct) =>
  a.price !== b.price ||
  a.discount !== b.discount ||
  a.salePrice !== b.salePrice ||
  a.promotion?.name !== b.promotion?.name ||
  a.promotion?.endsAt !== b.promotion?.endsAt;

/**
 * Cart lines are snapshots kept in localStorage, so a promotion that started
 * or ended since they were added leaves them stale. Re-prices them from the
 * shop catalogue (shared, cached query) so the total shown - and sent with
 * the order - matches what the API charges.
 */
const useCartPriceSync = () => {
  const setItems = useSetAtom(cartAtom);
  const { products } = useShopProducts({ type: "all", categoryId: null });

  useEffect(() => {
    if (products.length === 0) return;
    const byId = new Map(products.map((p) => [p.id, p]));
    setItems((prev) => {
      let changed = false;
      const next = prev.map((item) => {
        const fresh = byId.get(item.product.id);
        if (!fresh || !priceChanged(item.product, fresh)) return item;
        changed = true;
        return {
          ...item,
          product: {
            ...item.product,
            price: fresh.price,
            discount: fresh.discount,
            salePrice: fresh.salePrice,
            promotion: fresh.promotion,
          },
        };
      });
      // Same array when nothing moved, so storage isn't rewritten.
      return changed ? next : prev;
    });
  }, [products, setItems]);
};

export default useCartPriceSync;

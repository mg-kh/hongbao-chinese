/**
 * Deterministic pseudo-stats for the storefront. There's no ratings
 * endpoint yet, so star ratings are derived from the product id - the same id always yields the same numbers, so nothing flickers between
 * renders. Swap this for a real field on `TShopProduct` once the API has them.
 */
const hash = (input: string): number => {
  let h = 0;
  for (let i = 0; i < input.length; i++) {
    h = (h << 5) - h + input.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
};

/** 4.3 - 5.0, rounded to one decimal. */
export const productRating = (id: string): number =>
  Math.round((4.3 + (hash(`${id}:rating`) % 8) / 10) * 10) / 10;

/** Seeded products (courses, flashcards, mock tests) are never free. */
export const MIN_SEED_PRICE = 1000;
export const MAX_SEED_PRICE = 50000;

/** Returns the price, or throws if it is outside MIN..MAX_SEED_PRICE. */
export function seedPrice(price: number, label: string): number {
  if (
    !Number.isInteger(price) ||
    price < MIN_SEED_PRICE ||
    price > MAX_SEED_PRICE
  ) {
    throw new Error(
      `${label}: price ${price} must be between ${MIN_SEED_PRICE} and ${MAX_SEED_PRICE}`,
    );
  }
  return price;
}

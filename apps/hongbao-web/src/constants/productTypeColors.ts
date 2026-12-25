/**
 * Single source of truth for the color of each product type across the web
 * app (shop, cart, home pricing, profile, dashboard, search). Pair with the
 * icons in `@/components/icons/productTypeIcons`.
 *
 * course = red, mock test = purple (violet), flashcard = green.
 *
 * Class strings are written out in full so Tailwind can pick them up.
 */
export type TProductTypeColorKey = "course" | "mock-test" | "flashcard";

export const PRODUCT_TYPE_COLORS: Record<
  TProductTypeColorKey,
  {
    /** Mantine color name, for `color` props (Badge, InfoChip, ...). */
    mantine: string;
    /** Cover / thumbnail gradient, used with `bg-gradient-to-br!`. */
    gradient: string;
    /** Soft icon tile: tinted background + ink, both schemes. */
    tile: string;
    /** Solid label: type-color background + white ink (e.g. over images). */
    solid: string;
  }
> = {
  course: {
    mantine: "hongbao-red",
    gradient: "from-hongbao-red-500! to-hongbao-maroon-600!",
    tile: "bg-hongbao-red-50! text-hongbao-red-600! dark:text-night-red!",
    solid: "bg-hongbao-red-600! text-white!",
  },
  "mock-test": {
    mantine: "violet",
    gradient: "from-violet-500! to-purple-700!",
    tile: "bg-violet-50! text-violet-600! dark:text-night-violet!",
    solid: "bg-violet-600! text-white!",
  },
  flashcard: {
    mantine: "green",
    gradient: "from-green-500! to-emerald-700!",
    tile: "bg-green-50! text-green-600! dark:text-night-green!",
    solid: "bg-green-600! text-white!",
  },
};

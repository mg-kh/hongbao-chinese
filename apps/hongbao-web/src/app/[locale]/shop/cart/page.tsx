import { redirect } from "@/i18n/navigation";

/** The cart is gone (plans go straight to checkout); keep old links working. */
const Cart = async ({ params }: PageProps<"/[locale]/shop/cart">) => {
  const { locale } = await params;
  redirect({ href: "/plans", locale });
};

export default Cart;

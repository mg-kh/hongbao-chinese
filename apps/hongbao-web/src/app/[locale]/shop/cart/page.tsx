import type { Metadata } from "next";
import { NO_INDEX } from "@/lib/seo.server";
import CartPage from "@/app/[locale]/shop/cart/components/CartPage/CartPage";

export const metadata: Metadata = NO_INDEX;

const Cart = () => <CartPage />;

export default Cart;

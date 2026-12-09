import type { Metadata } from "next";
import { NO_INDEX } from "@/lib/seo.server";
import CheckoutPage from "@/app/[locale]/shop/checkout/components/CheckoutPage/CheckoutPage";

export const metadata: Metadata = NO_INDEX;

const Checkout = () => <CheckoutPage />;

export default Checkout;

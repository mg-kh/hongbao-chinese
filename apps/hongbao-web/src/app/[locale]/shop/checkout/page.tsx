import type { Metadata } from "next";
import { Suspense } from "react";
import { NO_INDEX } from "@/lib/seo.server";
import CheckoutPage from "@/app/[locale]/shop/checkout/components/CheckoutPage/CheckoutPage";

export const metadata: Metadata = NO_INDEX;

// Suspense: the page reads the chosen plan from the URL on the client.
const Checkout = () => (
  <Suspense>
    <CheckoutPage />
  </Suspense>
);

export default Checkout;

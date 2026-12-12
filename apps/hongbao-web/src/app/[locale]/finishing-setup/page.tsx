"use client";

import { Suspense } from "react";
import FinishingSetup from "./components/FinishingSetup/FinishingSetup";

/**
 * proxy.ts sends signed-in users here when their session has no role yet,
 * e.g. right after sign-up. See FinishingSetup/useContainer.ts.
 */
const FinishingSetupPage = () => (
  // useSearchParams needs a Suspense boundary.
  <Suspense>
    <FinishingSetup />
  </Suspense>
);

export default FinishingSetupPage;

"use client";

import EditDrawerProvider from "@/providers/EditDrawerProvider";
import { Suspense } from "react";
import ReelListPage from "@/app/[locale]/(dashboard)/dashboard/assets/reels/components/ReelListPage/ReelListPage";

// The list reads its starting category filter from the query string.
const Reels = () => {
  return (
    <EditDrawerProvider>
      <Suspense>
        <ReelListPage />
      </Suspense>
    </EditDrawerProvider>
  );
};

export default Reels;

"use client";

import EditDrawerProvider from "@/providers/EditDrawerProvider";
import ReelDetailPage from "@/app/[locale]/(dashboard)/dashboard/assets/reels/[reelId]/components/ReelDetailPage/ReelDetailPage";

const Page = () => {
  return (
    <EditDrawerProvider>
      <ReelDetailPage />
    </EditDrawerProvider>
  );
};

export default Page;

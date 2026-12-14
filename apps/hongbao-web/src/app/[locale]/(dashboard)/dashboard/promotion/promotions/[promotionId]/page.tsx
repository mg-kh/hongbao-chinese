"use client";

import EditDrawerProvider from "@/providers/EditDrawerProvider";
import PromotionDetailPage from "@/app/[locale]/(dashboard)/dashboard/promotion/promotions/[promotionId]/components/PromotionDetailPage/PromotionDetailPage";

const Page = () => {
  return (
    <EditDrawerProvider>
      <PromotionDetailPage />
    </EditDrawerProvider>
  );
};

export default Page;

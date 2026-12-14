"use client";

import EditDrawerProvider from "@/providers/EditDrawerProvider";
import PromotionListPage from "@/app/[locale]/(dashboard)/dashboard/promotion/promotions/components/PromotionListPage/PromotionListPage";

const PromotionsPage = () => {
  return (
    <EditDrawerProvider>
      <PromotionListPage />
    </EditDrawerProvider>
  );
};

export default PromotionsPage;

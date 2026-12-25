"use client";

import EditDrawerProvider from "@/providers/EditDrawerProvider";
import GeneratePromoCodePage from "@/app/[locale]/(dashboard)/dashboard/promotion/generate-promo-codes/components/GeneratePromoCodePage/GeneratePromoCodePage";

const PricingCourse = () => {
  return (
    <>
      <EditDrawerProvider>
        <GeneratePromoCodePage />
      </EditDrawerProvider>
    </>
  );
};

export default PricingCourse;

"use client";

import EditDrawerProvider from "@/providers/EditDrawerProvider";
import GenerateCouponPage from "@/app/[locale]/(dashboard)/dashboard/promotion/generate-coupons/components/GenerateCouponPage/GenerateCouponPage";

const PricingCourse = () => {
  return (
    <>
      <EditDrawerProvider>
        <GenerateCouponPage />
      </EditDrawerProvider>
    </>
  );
};

export default PricingCourse;

"use client";

import EditDrawerProvider from "@/providers/EditDrawerProvider";
import PricingCoursePage from "@/app/[locale]/(dashboard)/dashboard/promotion/course/components/PricingCoursePage/PricingCoursePage";

const PricingCourse = () => {
  return (
    <>
      <EditDrawerProvider>
        <PricingCoursePage />
      </EditDrawerProvider>
    </>
  );
};

export default PricingCourse;

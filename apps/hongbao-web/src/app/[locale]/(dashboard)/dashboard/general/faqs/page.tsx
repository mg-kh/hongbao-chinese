"use client";

import EditDrawerProvider from "@/providers/EditDrawerProvider";
import FaqPage from "@/app/[locale]/(dashboard)/dashboard/general/faqs/components/FaqPage/FaqPage";

const Faqs = () => {
  return (
    <EditDrawerProvider>
      <FaqPage />
    </EditDrawerProvider>
  );
};

export default Faqs;

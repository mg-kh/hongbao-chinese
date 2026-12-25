"use client";

import EditDrawerProvider from "@/providers/EditDrawerProvider";
import MockTestPage from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/components/MockTestPage/MockTestPage";

const MockTests = () => {
  return (
    <EditDrawerProvider>
      <MockTestPage />
    </EditDrawerProvider>
  );
};

export default MockTests;

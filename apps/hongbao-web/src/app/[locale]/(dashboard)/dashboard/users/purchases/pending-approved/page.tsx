"use client";

import EditDrawerProvider from "@/providers/EditDrawerProvider";
import PageComponent from "@/app/[locale]/(dashboard)/dashboard/users/purchases/pending-approved/components/PageComponent/PageComponent";

const Page = () => {
  return (
    <EditDrawerProvider>
      <PageComponent />
    </EditDrawerProvider>
  );
};

export default Page;

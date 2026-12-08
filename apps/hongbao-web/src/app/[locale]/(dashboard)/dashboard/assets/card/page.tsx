"use client";

import EditDrawerProvider from "@/providers/EditDrawerProvider";
import CardPage from "@/app/[locale]/(dashboard)/dashboard/assets/card/components/CardPage/CardPage";

const Card = () => {
  return (
    <EditDrawerProvider>
      <CardPage />
    </EditDrawerProvider>
  );
};

export default Card;

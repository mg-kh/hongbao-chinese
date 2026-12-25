"use client";

import EditDrawerProvider from "@/providers/EditDrawerProvider";
import FestiveGreetingPage from "@/app/[locale]/(dashboard)/dashboard/general/festive-greetings/components/FestiveGreetingPage/FestiveGreetingPage";

const FestiveGreetings = () => {
  return (
    <EditDrawerProvider>
      <FestiveGreetingPage />
    </EditDrawerProvider>
  );
};

export default FestiveGreetings;

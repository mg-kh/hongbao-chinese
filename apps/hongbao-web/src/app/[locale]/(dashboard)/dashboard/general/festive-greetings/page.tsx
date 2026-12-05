"use client";

import EditDrawerProvider from "@/providers/EditDrawerProvider";
import FestiveGreetingPage from "./components/FestiveGreetingPage/FestiveGreetingPage";

const FestiveGreetings = () => {
  return (
    <EditDrawerProvider>
      <FestiveGreetingPage />
    </EditDrawerProvider>
  );
};

export default FestiveGreetings;

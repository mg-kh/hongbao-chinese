"use client";

import EditDrawerProvider from "@/providers/EditDrawerProvider";
import HowItWorksVideoPage from "./components/HowItWorksVideoPage/HowItWorksVideoPage";

const HowItWorksVideos = () => {
  return (
    <EditDrawerProvider>
      <HowItWorksVideoPage />
    </EditDrawerProvider>
  );
};

export default HowItWorksVideos;

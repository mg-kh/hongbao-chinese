"use client";

import EditDrawerProvider from "@/providers/EditDrawerProvider";
import HowItWorksVideoPage from "@/app/[locale]/(dashboard)/dashboard/general/how-it-works-videos/components/HowItWorksVideoPage/HowItWorksVideoPage";

const HowItWorksVideos = () => {
  return (
    <EditDrawerProvider>
      <HowItWorksVideoPage />
    </EditDrawerProvider>
  );
};

export default HowItWorksVideos;

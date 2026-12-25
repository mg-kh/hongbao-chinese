"use client";

import EditDrawerProvider from "@/providers/EditDrawerProvider";
import VideoPage from "@/app/[locale]/(dashboard)/dashboard/assets/videos/components/VideoPage/VideoPage";

const SubLessons = () => {
  return (
    <EditDrawerProvider>
      <VideoPage />
    </EditDrawerProvider>
  );
};

export default SubLessons;

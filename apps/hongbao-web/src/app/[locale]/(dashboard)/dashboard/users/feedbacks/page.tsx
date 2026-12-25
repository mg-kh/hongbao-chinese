"use client";

import EditDrawerProvider from "@/providers/EditDrawerProvider";
import FeedbackPage from "@/app/[locale]/(dashboard)/dashboard/users/feedbacks/components/FeedbackPage/FeedbackPage";

const Page = () => {
  return (
    <EditDrawerProvider>
      <FeedbackPage />
    </EditDrawerProvider>
  );
};

export default Page;

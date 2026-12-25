"use client";

import EditDrawerProvider from "@/providers/EditDrawerProvider";
import ReviewFormLinkPage from "@/app/[locale]/(dashboard)/dashboard/general/review-form-links/components/ReviewFormLinkPage/ReviewFormLinkPage";

const ReviewFormLinks = () => {
  return (
    <EditDrawerProvider>
      <ReviewFormLinkPage />
    </EditDrawerProvider>
  );
};

export default ReviewFormLinks;

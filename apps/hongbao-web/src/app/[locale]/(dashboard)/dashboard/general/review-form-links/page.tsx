"use client";

import EditDrawerProvider from "@/providers/EditDrawerProvider";
import ReviewFormLinkPage from "./components/ReviewFormLinkPage/ReviewFormLinkPage";

const ReviewFormLinks = () => {
  return (
    <EditDrawerProvider>
      <ReviewFormLinkPage />
    </EditDrawerProvider>
  );
};

export default ReviewFormLinks;

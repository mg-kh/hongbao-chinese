"use client";

import EditDrawerProvider from "@/providers/EditDrawerProvider";
import FlashcardPage from "@/app/[locale]/(dashboard)/dashboard/assets/flashcard/components/FlashcardPage/FlashcardPage";

const Flashcard = () => {
  return (
    <EditDrawerProvider>
      <FlashcardPage />
    </EditDrawerProvider>
  );
};

export default Flashcard;

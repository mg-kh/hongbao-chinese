"use client";

import LoaderComponent from "@/components/LoaderComponent/LoaderComponent";
import { Stack } from "@mantine/core";
import { FormProvider } from "react-hook-form";
import FormFooter from "@/app/[locale]/(dashboard)/dashboard/assets/quizzes/components/QuestionEngineEditor/components/FormFooter/FormFooter";
import QuestionSection from "@/app/[locale]/(dashboard)/dashboard/assets/quizzes/components/QuestionEngineEditor/components/QuestionSection/QuestionSection";
import QuestionTypeSelector from "@/app/[locale]/(dashboard)/dashboard/assets/quizzes/components/QuestionEngineEditor/components/QuestionTypeSelector/QuestionTypeSelector";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/assets/quizzes/components/QuestionEngineEditor/useContainer";

const QuestionEngineEditor = () => {
  const { form, handleFormSubmit, isLoading, quizzId } = useContainer();
  return (
    <Stack className="min-h-[calc(100vh-60px)]">
      {isLoading ? (
        <LoaderComponent />
      ) : (
        <FormProvider {...form}>
          <form onSubmit={handleFormSubmit} id="question-form">
            <Stack className="flex-1">
              <QuestionTypeSelector />
              <QuestionSection />
            </Stack>
            <FormFooter />
          </form>
        </FormProvider>
      )}
    </Stack>
  );
};

export default QuestionEngineEditor;

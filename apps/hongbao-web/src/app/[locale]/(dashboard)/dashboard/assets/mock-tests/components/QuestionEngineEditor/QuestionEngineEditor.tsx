"use client";

import LoaderComponent from "@/components/LoaderComponent/LoaderComponent";
import { Stack } from "@mantine/core";
import { FormProvider } from "react-hook-form";
import FormFooter from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/components/QuestionEngineEditor/components/FormFooter/FormFooter";
import QuestionSection from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/components/QuestionEngineEditor/components/QuestionSection/QuestionSection";
import QuestionTypeSelector from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/components/QuestionEngineEditor/components/QuestionTypeSelector/QuestionTypeSelector";
import { TQuestionEditorConfig } from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/components/QuestionEngineEditor/types";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/components/QuestionEngineEditor/useContainer";

interface Props {
  /** Omit for mock-test quiz questions (read from the route). */
  config?: TQuestionEditorConfig;
}

const QuestionEngineEditor: React.FC<Props> = ({ config }) => {
  const { form, handleFormSubmit, isLoading, backHref } = useContainer(config);
  return (
    <Stack className="min-h-[calc(100vh-60px)]">
      {isLoading ? (
        <LoaderComponent />
      ) : (
        <FormProvider {...form}>
          <form onSubmit={handleFormSubmit} id="question-form">
            <Stack className="flex-1">
              <QuestionTypeSelector types={config?.types} />
              <QuestionSection />
            </Stack>
            <FormFooter backHref={backHref} />
          </form>
        </FormProvider>
      )}
    </Stack>
  );
};

export default QuestionEngineEditor;

"use client";

import LoaderComponent from "@/components/LoaderComponent/LoaderComponent";
import { Stack } from "@mantine/core";
import { FormProvider } from "react-hook-form";
import FormFooter from "./components/FormFooter/FormFooter";
import QuestionSection from "./components/QuestionSection/QuestionSection";
import QuestionTypeSelector from "./components/QuestionTypeSelector/QuestionTypeSelector";
import { TQuestionEditorConfig } from "./types";
import useContainer from "./useContainer";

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

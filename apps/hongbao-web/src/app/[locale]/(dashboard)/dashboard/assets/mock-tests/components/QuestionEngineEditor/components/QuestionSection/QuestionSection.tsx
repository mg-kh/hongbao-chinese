import FormSectionWrapper from "@/components/Inputs/FormSectionWrapper/FormSectionWrapper";
import { useFormContext, useWatch } from "react-hook-form";
import MultipleChoice from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/components/QuestionEngineEditor/components/QuestionForms/MultipleChoice/MultipleChoice";
import RearrangeForm from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/components/QuestionEngineEditor/components/QuestionForms/RearrangeForm/RearrangeForm";
import { QuestionType } from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/components/QuestionEngineEditor/components/QuestionTypeSelector/QuestionTypeSelector";
import MatchingForm from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/components/QuestionEngineEditor/components/QuestionForms/MatchingForm/MatchingForm";
import FillInTheBlankForm from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/components/QuestionEngineEditor/components/QuestionForms/FillInTheBlankForm/FillInTheBlankForm";
import TrueOrFalseForm from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/components/QuestionEngineEditor/components/QuestionForms/TrueOrFalseForm/TrueOrFalseForm";

const QuestionSection = () => {
  const { control } = useFormContext();
  const type = useWatch({
    control,
    name: "type",
  });
  return (
    <FormSectionWrapper sectionTitle="Build Questions">
      {type === QuestionType.MULTIPLE_CHOICES && <MultipleChoice />}

      {type === QuestionType.TRUE_OR_FALSE && <TrueOrFalseForm />}

      {type === QuestionType.REARRANGE && <RearrangeForm />}

      {type === QuestionType.MATCHING && <MatchingForm />}

      {type === QuestionType.FILL_IN_THE_BLANK && <FillInTheBlankForm />}
    </FormSectionWrapper>
  );
};

export default QuestionSection;

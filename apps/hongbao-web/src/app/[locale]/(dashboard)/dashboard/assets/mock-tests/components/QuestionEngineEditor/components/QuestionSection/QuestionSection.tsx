import FormSectionWrapper from "@/components/Inputs/FormSectionWrapper/FormSectionWrapper";
import { useFormContext, useWatch } from "react-hook-form";
import MultipleChoice from "../QuestionForms/MultipleChoice/MultipleChoice";
import RearrangeForm from "../QuestionForms/RearrangeForm/RearrangeForm";
import { QuestionType } from "../QuestionTypeSelector/QuestionTypeSelector";
import MatchingForm from "../QuestionForms/MatchingForm/MatchingForm";
import FillInTheBlankForm from "../QuestionForms/FillInTheBlankForm/FillInTheBlankForm";
import TrueOrFalseForm from "../QuestionForms/TrueOrFalseForm/TrueOrFalseForm";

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

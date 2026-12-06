import { FieldValues, UseFormReturn } from "react-hook-form";

interface Props<T extends FieldValues> {
  form: UseFormReturn<T>;
  isPending?: boolean;
}
const useCheckIsvalidSubmitButton = <T extends FieldValues>({
  form,
  isPending,
}: Props<T>): { isValid: boolean } => {
  // formState is a subscription proxy: every field must be read on every
  // render, otherwise react-hook-form stops tracking it (a short-circuited
  // `isValid && isDirty` never subscribes to isDirty while the form is invalid,
  // leaving the submit button stuck disabled).
  const { isValid, isDirty } = form.formState;
  return {
    isValid: isValid && isDirty && !isPending,
  };
};

export default useCheckIsvalidSubmitButton;

import React from "react";
import CustomTextInput from "@/components/Inputs/CustomTextInput/CustomTextInput";
import OperationDialog from "@/components/Modals/OperationDialog/OperationDialog";
import { Stack } from "@mantine/core";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/[mockTestId]/quizzes/components/SectionDialog/useContainer";

interface Props {
  /** Defaults to the quiz open in the edit drawer. */
  quizId?: string;
  /** Defaults to the mock test quiz queries. */
  invalidateKeys?: (string | unknown[])[];
}

const SectionDialog: React.FC<Props> = (props) => {
  const { opened, close, form, isPending, disabled, handleFormSubmit } =
    useContainer(props);
  return (
    <OperationDialog
      opened={opened}
      onClose={close}
      title={"Add new section"}
      isLoading={isPending}
      handleConfirm={handleFormSubmit}
      disabled={disabled}
      zIndex={1000}
    >
      <form>
        <Stack>
          <CustomTextInput name="title" control={form.control} label="Title" />
          <CustomTextInput
            name="description"
            control={form.control}
            label="Description"
          />
        </Stack>
      </form>
    </OperationDialog>
  );
};

export default SectionDialog;

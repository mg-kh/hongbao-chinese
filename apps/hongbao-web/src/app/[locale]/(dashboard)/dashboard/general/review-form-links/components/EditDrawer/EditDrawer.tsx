"use client";

import EditDrawerFrame from "@/components/EditDrawerFrame/EditDrawerFrame";
import CustomNumberInput from "@/components/Inputs/CustomNumberInput/CustomNumberInput";
import CustomSwitch from "@/components/Inputs/CustomSwitch/CustomSwitch";
import CustomTextArea from "@/components/Inputs/CustomTextArea/CustomTextArea";
import CustomTextInput from "@/components/Inputs/CustomTextInput/CustomTextInput";
import FormSectionWrapper from "@/components/Inputs/FormSectionWrapper/FormSectionWrapper";
import { Stack } from "@mantine/core";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/general/review-form-links/components/EditDrawer/useContainer";

const EditDrawer = () => {
  const {
    form,
    isFetching,
    isPending,
    isDeletePending,
    isValid,
    handleFormSubmit,
    handleDelete,
  } = useContainer();

  return (
    <EditDrawerFrame
      title="Review Form Link"
      handleUpdate={handleFormSubmit}
      handleDelete={handleDelete}
      isLoading={isFetching}
      isDeletePending={isDeletePending}
      isPending={isPending}
      isValid={isValid}
    >
      <form id="form-area" onSubmit={handleFormSubmit}>
        <Stack>
          <FormSectionWrapper sectionTitle="Basic info">
            <CustomTextInput
              control={form.control}
              name="title"
              label="Title"
              placeholder="e.g. Course feedback survey"
              withAsterisk
            />
            <CustomTextInput
              control={form.control}
              name="url"
              label="Form link"
              placeholder="https://forms.gle/..."
              withAsterisk
            />
            <CustomTextArea
              control={form.control}
              name="description"
              label="Description"
              maxLength={500}
            />
          </FormSectionWrapper>
          <FormSectionWrapper sectionTitle="Display">
            <CustomNumberInput
              control={form.control}
              name="sortOrder"
              label="Order"
              description="Lower numbers are shown first."
              min={0}
              max={9999}
              allowDecimal={false}
            />
            <CustomSwitch
              control={form.control}
              name="isActive"
              label="Active"
            />
          </FormSectionWrapper>
        </Stack>
      </form>
    </EditDrawerFrame>
  );
};

export default EditDrawer;

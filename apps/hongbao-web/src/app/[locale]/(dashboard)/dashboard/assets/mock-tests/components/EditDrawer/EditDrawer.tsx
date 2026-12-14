"use client";

import EditDrawerFrame from "@/components/EditDrawerFrame/EditDrawerFrame";
import CustomImageUpload from "@/components/Inputs/CustomImageUpload/CustomImageUpload";
import CustomNumberInput from "@/components/Inputs/CustomNumberInput/CustomNumberInput";
import CustomSwitch from "@/components/Inputs/CustomSwitch/CustomSwitch";
import CustomTextArea from "@/components/Inputs/CustomTextArea/CustomTextArea";
import CustomTextInput from "@/components/Inputs/CustomTextInput/CustomTextInput";
import DropDownInput from "@/components/Inputs/DropDownInput/DropDownInput";
import FormSectionWrapper from "@/components/Inputs/FormSectionWrapper/FormSectionWrapper";
import { Stack } from "@mantine/core";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/components/EditDrawer/useContainer";

const EditDrawer = () => {
  const {
    form,
    categoryDropdownData,
    categoryDropdownDataLoading,
    isFetching,
    isPending,
    isDeletePending,
    isValid,
    handleFormSubmit,
    handleDelete,
  } = useContainer();
  return (
    <EditDrawerFrame
      title="Mock Test Editor"
      handleUpdate={handleFormSubmit}
      handleDelete={handleDelete}
      isLoading={isFetching}
      isDeletePending={isDeletePending}
      isPending={isPending}
      isValid={isValid}
    >
      <form id="form-area" onSubmit={handleFormSubmit}>
        <Stack>
          <FormSectionWrapper sectionTitle="Basic Info">
            <CustomImageUpload
              control={form.control}
              name="imageUrl"
              label="Cover image (optional)"
            />
            <CustomTextInput
              name="title"
              control={form.control}
              label="Title"
            />
            <CustomTextArea
              name="description"
              control={form.control}
              label="Description"
            />
            <DropDownInput
              control={form.control}
              name="categoryId"
              data={categoryDropdownData}
              isLoading={categoryDropdownDataLoading}
              label="Category"
            />
          </FormSectionWrapper>
          <FormSectionWrapper sectionTitle="Pricing">
            <CustomNumberInput
              control={form.control}
              name="price"
              thousandSeparator=","
              label="Price"
            />
            <CustomNumberInput
              control={form.control}
              name="perTime"
              label="Per time"
            />
          </FormSectionWrapper>
          <FormSectionWrapper sectionTitle="Others">
            <CustomSwitch
              control={form.control}
              name="published"
              label="Is published?"
            />
          </FormSectionWrapper>
        </Stack>
      </form>
    </EditDrawerFrame>
  );
};

export default EditDrawer;

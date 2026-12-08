"use client";

import EditDrawerFrame from "@/components/EditDrawerFrame/EditDrawerFrame";
import CustomTextArea from "@/components/Inputs/CustomTextArea/CustomTextArea";
import CustomTextInput from "@/components/Inputs/CustomTextInput/CustomTextInput";
import DropDownInput from "@/components/Inputs/DropDownInput/DropDownInput";
import FormSectionWrapper from "@/components/Inputs/FormSectionWrapper/FormSectionWrapper";
import { Stack } from "@mantine/core";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/assets/blog-sub-category/components/EditDrawer/useContainer";

const EditDrawer = () => {
  const {
    form,
    isFetching,
    isPending,
    isDeletePending,
    isValid,
    handleFormSubmit,
    handleDelete,
    blogCategoryDropdownData,
    isCategoriesLoading,
  } = useContainer();

  return (
    <EditDrawerFrame
      title="Blog Sub-category"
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
            <DropDownInput
              control={form.control}
              name="categoryId"
              label="Category"
              placeholder="Select a category"
              description="Moving a sub-category also moves its posts"
              data={blogCategoryDropdownData}
              isLoading={isCategoriesLoading}
              searchable
              withAsterisk
            />
            <CustomTextInput
              control={form.control}
              name="name"
              label="Name"
              withAsterisk
            />
            <CustomTextArea
              control={form.control}
              name="description"
              label="Description"
              maxLength={500}
            />
          </FormSectionWrapper>
        </Stack>
      </form>
    </EditDrawerFrame>
  );
};

export default EditDrawer;

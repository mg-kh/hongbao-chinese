"use client";

import EditDrawerFrame from "@/components/EditDrawerFrame/EditDrawerFrame";
import CustomImageUpload from "@/components/Inputs/CustomImageUpload/CustomImageUpload";
import CustomSwitch from "@/components/Inputs/CustomSwitch/CustomSwitch";
import CustomTextArea from "@/components/Inputs/CustomTextArea/CustomTextArea";
import CustomTextInput from "@/components/Inputs/CustomTextInput/CustomTextInput";
import DropDownInput from "@/components/Inputs/DropDownInput/DropDownInput";
import FormSectionWrapper from "@/components/Inputs/FormSectionWrapper/FormSectionWrapper";
import { Stack } from "@mantine/core";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/assets/reels/components/ReelDrawer/useContainer";

/** Create a reel, or edit one's title, category, cover and status. */
const ReelDrawer = () => {
  const {
    form,
    isEdit,
    isFetching,
    isPending,
    isDeletePending,
    isValid,
    handleFormSubmit,
    handleDelete,
    reelCategoryDropdownData,
    isCategoriesLoading,
  } = useContainer();

  return (
    <EditDrawerFrame
      title="Reel"
      handleUpdate={handleFormSubmit}
      handleDelete={handleDelete}
      showDelete={isEdit}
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
              withAsterisk
            />
            <DropDownInput
              control={form.control}
              name="categoryId"
              label="Category"
              placeholder="Pick a category"
              data={reelCategoryDropdownData}
              isLoading={isCategoriesLoading}
              searchable
              withAsterisk
            />
            <CustomTextArea
              control={form.control}
              name="description"
              label="Description"
              maxLength={2000}
            />
          </FormSectionWrapper>
          <FormSectionWrapper sectionTitle="Cover">
            <CustomImageUpload
              control={form.control}
              name="coverImage"
              description="Portrait (9:16) works best. Without one, the first episode's thumbnail is used."
              previewWidth={140}
            />
          </FormSectionWrapper>
          <FormSectionWrapper sectionTitle="Visibility">
            <CustomSwitch
              control={form.control}
              name="published"
              label="Published"
              description="Only published reels appear on the reels page. New reels start as drafts so you can add episodes first."
            />
          </FormSectionWrapper>
        </Stack>
      </form>
    </EditDrawerFrame>
  );
};

export default ReelDrawer;

"use client";

import EditDrawerFrame from "@/components/EditDrawerFrame/EditDrawerFrame";
import CustomNumberInput from "@/components/Inputs/CustomNumberInput/CustomNumberInput";
import CustomSwitch from "@/components/Inputs/CustomSwitch/CustomSwitch";
import CustomTextArea from "@/components/Inputs/CustomTextArea/CustomTextArea";
import CustomTextInput from "@/components/Inputs/CustomTextInput/CustomTextInput";
import FormSectionWrapper from "@/components/Inputs/FormSectionWrapper/FormSectionWrapper";
import { Stack } from "@mantine/core";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/general/how-it-works-videos/components/EditDrawer/useContainer";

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
      title="How It Works Video"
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
              placeholder="e.g. How to buy a course"
              withAsterisk
            />
            <CustomTextInput
              control={form.control}
              name="url"
              label="Video link"
              placeholder="https://www.youtube.com/watch?v=..."
              description="YouTube, Vimeo or a direct video file (.mp4 / .m3u8) link."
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
            <CustomSwitch
              control={form.control}
              name="showOnHomePage"
              label="Show on home page"
              description='Also play this video in the home page "Watch how Hong Bao works" section.'
            />
          </FormSectionWrapper>
        </Stack>
      </form>
    </EditDrawerFrame>
  );
};

export default EditDrawer;

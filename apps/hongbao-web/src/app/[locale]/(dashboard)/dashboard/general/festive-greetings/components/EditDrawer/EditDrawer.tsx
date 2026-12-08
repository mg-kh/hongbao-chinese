"use client";

import EditDrawerFrame from "@/components/EditDrawerFrame/EditDrawerFrame";
import FestiveGreetingBanner from "@/components/FestiveGreetingBanner/FestiveGreetingBanner";
import CustomDateInput from "@/components/Inputs/CustomDateInput/CustomDateInput";
import CustomSwitch from "@/components/Inputs/CustomSwitch/CustomSwitch";
import CustomTextArea from "@/components/Inputs/CustomTextArea/CustomTextArea";
import CustomTextInput from "@/components/Inputs/CustomTextInput/CustomTextInput";
import FormSectionWrapper from "@/components/Inputs/FormSectionWrapper/FormSectionWrapper";
import { Group, Stack, Text } from "@mantine/core";
import ImageField from "@/app/[locale]/(dashboard)/dashboard/general/festive-greetings/components/ImageField/ImageField";
import GradientPicker from "@/app/[locale]/(dashboard)/dashboard/general/festive-greetings/components/GradientPicker/GradientPicker";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/general/festive-greetings/components/EditDrawer/useContainer";

const EditDrawer = () => {
  const {
    form,
    preview,
    isFetching,
    isPending,
    isDeletePending,
    isValid,
    handleFormSubmit,
    handleDelete,
  } = useContainer();
  const { errors } = form.formState;

  return (
    <EditDrawerFrame
      title="Festive Greeting"
      size="lg"
      handleUpdate={handleFormSubmit}
      handleDelete={handleDelete}
      isLoading={isFetching}
      isDeletePending={isDeletePending}
      isPending={isPending}
      isValid={isValid}
    >
      <form id="form-area" onSubmit={handleFormSubmit}>
        <Stack>
          <Stack gap={6}>
            <Text size="sm" fw={600}>
              Preview
            </Text>
            <FestiveGreetingBanner greeting={preview} />
          </Stack>

          <FormSectionWrapper sectionTitle="Occasion">
            <CustomTextInput
              control={form.control}
              name="title"
              label="Occasion name"
              placeholder="e.g. Chinese New Year 2027"
              description="Only shown here in the dashboard."
              withAsterisk
            />
            <GradientPicker form={form} />
          </FormSectionWrapper>

          <FormSectionWrapper sectionTitle="Greeting words">
            <CustomTextInput
              control={form.control}
              name="greeting"
              label="Greeting (Chinese)"
              placeholder="e.g. 新年快乐，万事如意"
              withAsterisk
            />
            <CustomTextInput
              control={form.control}
              name="pinyin"
              label="Pinyin"
              placeholder="e.g. Xīnnián kuàilè, wànshì rúyì"
            />
            <CustomTextArea
              control={form.control}
              name="message"
              label="Message"
              placeholder="e.g. Happy New Year! Wishing you good luck in your Chinese studies."
              description="Meaning or wishes shown under the greeting."
              maxLength={500}
            />
            <ImageField form={form} />
          </FormSectionWrapper>

          <FormSectionWrapper sectionTitle="When to show">
            <Group grow align="flex-start">
              <CustomDateInput
                control={form.control}
                name="startDate"
                label="Start date"
                valueFormat="DD MMM YYYY"
                clearable={false}
                withAsterisk
              />
              <CustomDateInput
                control={form.control}
                name="endDate"
                label="End date"
                valueFormat="DD MMM YYYY"
                clearable={false}
                error={errors.endDate?.message}
                withAsterisk
              />
            </Group>
            <Text size="xs" c="dimmed">
              Shown on the home page on both dates and every day between them
              (Myanmar time).
            </Text>
            <CustomSwitch
              control={form.control}
              name="isActive"
              label="Active"
              description="Turn off to hide it without deleting."
            />
          </FormSectionWrapper>
        </Stack>
      </form>
    </EditDrawerFrame>
  );
};

export default EditDrawer;

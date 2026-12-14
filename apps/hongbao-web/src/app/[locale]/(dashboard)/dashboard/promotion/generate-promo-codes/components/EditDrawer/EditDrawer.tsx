"use client";

import { pluralize } from "@/utils/pluralize";
import EditDrawerFrame from "@/components/EditDrawerFrame/EditDrawerFrame";
import CustomNumberInput from "@/components/Inputs/CustomNumberInput/CustomNumberInput";
import CustomSwitch from "@/components/Inputs/CustomSwitch/CustomSwitch";
import CustomTextInput from "@/components/Inputs/CustomTextInput/CustomTextInput";
import DropDownInput from "@/components/Inputs/DropDownInput/DropDownInput";
import FormSectionWrapper from "@/components/Inputs/FormSectionWrapper/FormSectionWrapper";
import { Badge, Group, Stack, Text } from "@mantine/core";
import { DatePickerInput, DatesRangeValue } from "@mantine/dates";
import "@mantine/dates/styles.css";
import { CalendarDotsIcon } from "@phosphor-icons/react";
import dayjs from "dayjs";
import { map } from "lodash";
import { Controller } from "react-hook-form";
import AttachProductSection from "@/app/[locale]/(dashboard)/dashboard/promotion/generate-promo-codes/components/AttachProductSection/AttachProductSection";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/promotion/generate-promo-codes/components/EditDrawer/useContianer";

const DISCOUNT_TYPE_OPTIONS = [
  { label: "Percentage", value: "PERCENTAGE" },
  { label: "Fixed", value: "FIXED" },
];

const EditDrawer = () => {
  const {
    handleFormSubmit,
    handleDelete,
    form,
    courseFields,
    appendCourse,
    removeCourse,
    mockTestFields,
    appendMockTest,
    removeMockTest,
    flashcardFields,
    appendFlashcard,
    removeFlashcard,
    isFetching,
    isPending,
    isDeletePending,
    isValid,
    attachError,
    courseRes,
    mockTestRes,
    flashcardRes,
  } = useContainer();

  const courseOptions = map(courseRes, (course) => ({
    label: course?.title,
    value: course?.id,
  }));

  const mockTestOptions = map(mockTestRes, (mockTest) => ({
    label: mockTest?.title,
    value: mockTest?.id,
  }));

  const flashcardOptions = map(flashcardRes, (flashcard) => ({
    label: flashcard?.name,
    value: flashcard?.id,
  }));

  const [startsAt, expiresAt] = form.watch("dateRange") ?? [null, null];
  const today = dayjs().startOf("day");
  const daysUntilStart = startsAt
    ? dayjs(startsAt).startOf("day").diff(today, "day")
    : null;
  const daysUntilExpiry = expiresAt
    ? dayjs(expiresAt).startOf("day").diff(today, "day")
    : null;

  return (
    <EditDrawerFrame
      title="Promo Code Builder"
      handleUpdate={handleFormSubmit}
      handleDelete={handleDelete}
      isLoading={isFetching}
      isDeletePending={isDeletePending}
      isPending={isPending}
      isValid={isValid}
    >
      <form id="form-area" onSubmit={handleFormSubmit}>
        <Stack>
          {/* Basic Info */}
          <FormSectionWrapper sectionTitle="Basic Info">
            <CustomTextInput control={form.control} name="code" label="Code" />
            <CustomTextInput
              control={form.control}
              name="description"
              label="Description"
            />
            <DropDownInput
              name="discountType"
              control={form.control}
              data={DISCOUNT_TYPE_OPTIONS}
              label="Discount Type"
              // Required: re-clicking the selected option must not clear it.
              allowDeselect={false}
            />
          </FormSectionWrapper>
          {/* Pricing */}
          <FormSectionWrapper sectionTitle="Pricing">
            <CustomNumberInput
              control={form.control}
              name="discountValue"
              thousandSeparator=","
              label="Discount Value"
              min={0}
            />
            <CustomNumberInput
              control={form.control}
              name="usageLimit"
              label="Usage Limit"
              min={1}
            />
            <CustomNumberInput
              control={form.control}
              name="perUserLimit"
              label="Per User Limit"
              min={1}
            />
          </FormSectionWrapper>
          {/* Attach Products */}
          <AttachProductSection
            control={form.control}
            name="courses"
            idKey="courseId"
            fields={courseFields}
            options={courseOptions}
            sectionTitle="Attach Course"
            label="Attach course"
            placeholder="Select course"
            onAppend={() => appendCourse({ courseId: "" })}
            onRemove={removeCourse}
          />
          <AttachProductSection
            control={form.control}
            name="mockTests"
            idKey="mockTestId"
            fields={mockTestFields}
            options={mockTestOptions}
            sectionTitle="Attach Mock Test"
            label="Attach mock test"
            placeholder="Select mock test"
            onAppend={() => appendMockTest({ mockTestId: "" })}
            onRemove={removeMockTest}
          />
          <AttachProductSection
            control={form.control}
            name="flashcards"
            idKey="flashcardId"
            fields={flashcardFields}
            options={flashcardOptions}
            sectionTitle="Attach Flashcard"
            label="Attach flashcard"
            placeholder="Select flashcard"
            onAppend={() => appendFlashcard({ flashcardId: "" })}
            onRemove={removeFlashcard}
          />
          {attachError && (
            <Text c="red" size="sm">
              {attachError}
            </Text>
          )}
          {/* Other */}
          <FormSectionWrapper sectionTitle="Other">
            <CustomSwitch
              control={form.control}
              name="isActive"
              label="Is Active?"
            />
            <Controller
              control={form.control}
              name="dateRange"
              render={({
                field: { value, onChange, ...field },
                fieldState,
              }) => (
                <DatePickerInput
                  {...field}
                  type="range"
                  label="Active Period"
                  placeholder="Select start and end date"
                  value={value as DatesRangeValue<string>}
                  onChange={(v) => onChange(v)}
                  valueFormat="DD-MM-YYYY"
                  minDate={today.toDate()}
                  allowSingleDateInRange
                  clearable
                  highlightToday
                  rightSection={<CalendarDotsIcon />}
                  error={fieldState.error?.message}
                />
              )}
            />
            {(daysUntilStart !== null || daysUntilExpiry !== null) && (
              <Group gap="xs">
                {daysUntilStart !== null && daysUntilStart > 0 && (
                  <Badge color="blue" variant="light" radius="xl">
                    Starts in {pluralize(daysUntilStart, "day")}
                  </Badge>
                )}
                {daysUntilExpiry !== null && (
                  <Badge
                    color={daysUntilExpiry < 0 ? "red" : "orange"}
                    variant="light"
                    radius="xl"
                  >
                    {daysUntilExpiry < 0
                      ? "Expired"
                      : daysUntilExpiry === 0
                        ? "Expires today"
                        : `Expires in ${pluralize(daysUntilExpiry, "day")}`}
                  </Badge>
                )}
              </Group>
            )}
          </FormSectionWrapper>
        </Stack>
      </form>
    </EditDrawerFrame>
  );
};

export default EditDrawer;

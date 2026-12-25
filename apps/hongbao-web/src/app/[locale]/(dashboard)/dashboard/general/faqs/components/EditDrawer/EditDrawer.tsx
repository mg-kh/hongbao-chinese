"use client";

import EditDrawerFrame from "@/components/EditDrawerFrame/EditDrawerFrame";
import CustomNumberInput from "@/components/Inputs/CustomNumberInput/CustomNumberInput";
import CustomSwitch from "@/components/Inputs/CustomSwitch/CustomSwitch";
import CustomTextArea from "@/components/Inputs/CustomTextArea/CustomTextArea";
import CustomTextInput from "@/components/Inputs/CustomTextInput/CustomTextInput";
import FormSectionWrapper from "@/components/Inputs/FormSectionWrapper/FormSectionWrapper";
import { SegmentedControl, Stack, Text } from "@mantine/core";
import { TFaqLocale } from "@/app/[locale]/(dashboard)/dashboard/general/types/general.type";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/general/faqs/components/EditDrawer/useContainer";

const EditDrawer = () => {
  const {
    form,
    locale,
    setLocale,
    hasEnError,
    hasMmError,
    isFetching,
    isPending,
    isDeletePending,
    isValid,
    handleFormSubmit,
    handleDelete,
  } = useContainer();

  // Both languages live in one form; only the selected one is rendered.
  const isEn = locale === "en";

  return (
    <EditDrawerFrame
      title="FAQ"
      handleUpdate={handleFormSubmit}
      handleDelete={handleDelete}
      isLoading={isFetching}
      isDeletePending={isDeletePending}
      isPending={isPending}
      isValid={isValid}
    >
      <form id="form-area" onSubmit={handleFormSubmit}>
        <Stack>
          <FormSectionWrapper sectionTitle="Question">
            <SegmentedControl
              fullWidth
              value={locale}
              onChange={(v) => setLocale(v as TFaqLocale)}
              data={[
                {
                  value: "en",
                  label: (
                    <Text size="sm" c={hasEnError ? "red" : undefined}>
                      English
                    </Text>
                  ),
                },
                {
                  value: "mm",
                  label: (
                    <Text size="sm" c={hasMmError ? "red" : undefined}>
                      Myanmar
                    </Text>
                  ),
                },
              ]}
            />
            {isEn ? (
              <>
                <CustomTextInput
                  key="questionEn"
                  control={form.control}
                  name="questionEn"
                  label="Question"
                  placeholder="e.g. Is Hong Bao really free?"
                  withAsterisk
                />
                <CustomTextArea
                  key="answerEn"
                  control={form.control}
                  name="answerEn"
                  label="Answer"
                  withAsterisk
                  autosize
                  minRows={4}
                  maxLength={3000}
                />
              </>
            ) : (
              <>
                <CustomTextInput
                  key="questionMm"
                  control={form.control}
                  name="questionMm"
                  label="Question"
                  description="Leave blank to show the English text."
                  placeholder="e.g. Hong Bao က တကယ် အခမဲ့လား။"
                />
                <CustomTextArea
                  key="answerMm"
                  control={form.control}
                  name="answerMm"
                  label="Answer"
                  autosize
                  minRows={4}
                  maxLength={3000}
                />
              </>
            )}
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

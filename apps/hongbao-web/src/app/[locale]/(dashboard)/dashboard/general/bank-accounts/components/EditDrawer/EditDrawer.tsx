"use client";

import EditDrawerFrame from "@/components/EditDrawerFrame/EditDrawerFrame";
import CustomNumberInput from "@/components/Inputs/CustomNumberInput/CustomNumberInput";
import CustomSwitch from "@/components/Inputs/CustomSwitch/CustomSwitch";
import CustomTextArea from "@/components/Inputs/CustomTextArea/CustomTextArea";
import CustomTextInput from "@/components/Inputs/CustomTextInput/CustomTextInput";
import FormSectionWrapper from "@/components/Inputs/FormSectionWrapper/FormSectionWrapper";
import { Stack } from "@mantine/core";
import QrImageField from "@/app/[locale]/(dashboard)/dashboard/general/bank-accounts/components/QrImageField/QrImageField";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/general/bank-accounts/components/EditDrawer/useContainer";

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
      title="Bank Account"
      handleUpdate={handleFormSubmit}
      handleDelete={handleDelete}
      isLoading={isFetching}
      isDeletePending={isDeletePending}
      isPending={isPending}
      isValid={isValid}
    >
      <form id="form-area" onSubmit={handleFormSubmit}>
        <Stack>
          <FormSectionWrapper sectionTitle="Transfer info">
            <CustomTextInput
              control={form.control}
              name="bankName"
              label="Bank / Wallet name"
              placeholder="e.g. KBZ Pay"
              withAsterisk
            />
            <CustomTextInput
              control={form.control}
              name="accountName"
              label="Account name"
              withAsterisk
            />
            <CustomTextInput
              control={form.control}
              name="accountNumber"
              label="Account / Phone number"
              withAsterisk
            />
            <QrImageField form={form} />
            <CustomTextArea
              control={form.control}
              name="note"
              label="Note"
              description="Optional instructions shown to the user."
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
              label="Show at checkout"
            />
          </FormSectionWrapper>
        </Stack>
      </form>
    </EditDrawerFrame>
  );
};

export default EditDrawer;

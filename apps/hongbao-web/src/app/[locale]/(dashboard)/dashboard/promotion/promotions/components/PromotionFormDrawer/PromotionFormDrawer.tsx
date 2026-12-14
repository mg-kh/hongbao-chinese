"use client";

import EditDrawerFrame from "@/components/EditDrawerFrame/EditDrawerFrame";
import CustomDateTimeInput from "@/components/Inputs/CustomDateTimeInput/CustomDateTimeInput";
import CustomNumberInput from "@/components/Inputs/CustomNumberInput/CustomNumberInput";
import CustomSwitch from "@/components/Inputs/CustomSwitch/CustomSwitch";
import CustomTextArea from "@/components/Inputs/CustomTextArea/CustomTextArea";
import CustomTextInput from "@/components/Inputs/CustomTextInput/CustomTextInput";
import DropDownInput from "@/components/Inputs/DropDownInput/DropDownInput";
import FormSectionWrapper from "@/components/Inputs/FormSectionWrapper/FormSectionWrapper";
import { Text } from "@mantine/core";
import { PromotionType } from "@repo/shared";
import React from "react";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/promotion/promotions/components/PromotionFormDrawer/useContainer";
import { PROMOTION_TYPE_LABEL } from "@/app/[locale]/(dashboard)/dashboard/promotion/promotions/utils/promotion";

const TYPE_OPTIONS = Object.values(PromotionType).map((value) => ({
  value,
  label: PROMOTION_TYPE_LABEL[value],
}));

/** Create or edit a promotion's details (products are managed on its page). */
const PromotionFormDrawer: React.FC = () => {
  const {
    form,
    isEdit,
    discountType,
    handleFormSubmit,
    handleDelete,
    isFetching,
    isPending,
    isDeletePending,
    isValid,
  } = useContainer();
  const isPercent = discountType === PromotionType.PERCENTAGE;

  return (
    <EditDrawerFrame
      title={isEdit ? "Edit Promotion" : "New Promotion"}
      handleUpdate={handleFormSubmit}
      handleDelete={handleDelete}
      showDelete={isEdit}
      isLoading={isFetching}
      isPending={isPending}
      isDeletePending={isDeletePending}
      isValid={isValid}
    >
      <form id="form-area" onSubmit={handleFormSubmit}>
        <div className="flex flex-col gap-4">
          <FormSectionWrapper sectionTitle="Basic Info">
            <CustomTextInput control={form.control} name="name" label="Name" />
            <CustomTextArea
              control={form.control}
              name="description"
              label="Description"
              rows={3}
            />
          </FormSectionWrapper>

          <FormSectionWrapper sectionTitle="Discount">
            <DropDownInput
              control={form.control}
              name="discountType"
              data={TYPE_OPTIONS}
              label="Type"
              allowDeselect={false}
            />
            <CustomNumberInput
              control={form.control}
              name="discountValue"
              label={isPercent ? "Percent off" : "Amount off"}
              min={1}
              max={isPercent ? 99 : undefined}
              suffix={isPercent ? "%" : " MMK"}
              thousandSeparator={isPercent ? undefined : ","}
              allowDecimal={false}
            />
            <Text size="xs" c="dimmed">
              {isPercent
                ? "Taken off each product's list price, e.g. 20% off 30,000 MMK = 24,000 MMK."
                : "Taken off each product's list price, e.g. 2,000 MMK off 30,000 MMK = 28,000 MMK (never below 0)."}
            </Text>
          </FormSectionWrapper>

          <FormSectionWrapper sectionTitle="Schedule">
            <CustomSwitch
              control={form.control}
              name="isActive"
              label="Active"
            />
            <CustomDateTimeInput
              control={form.control}
              name="startsAt"
              label="Starts at"
              description="Empty = starts immediately"
            />
            <CustomDateTimeInput
              control={form.control}
              name="endsAt"
              label="Ends at"
              description="Empty = runs until turned off"
            />
          </FormSectionWrapper>
        </div>
      </form>
    </EditDrawerFrame>
  );
};

export default PromotionFormDrawer;

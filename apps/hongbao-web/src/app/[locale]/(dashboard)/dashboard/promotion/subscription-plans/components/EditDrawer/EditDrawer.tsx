"use client";

import EditDrawerFrame from "@/components/EditDrawerFrame/EditDrawerFrame";
import CustomNumberInput from "@/components/Inputs/CustomNumberInput/CustomNumberInput";
import CustomSwitch from "@/components/Inputs/CustomSwitch/CustomSwitch";
import CustomTextArea from "@/components/Inputs/CustomTextArea/CustomTextArea";
import CustomTextInput from "@/components/Inputs/CustomTextInput/CustomTextInput";
import FormSectionWrapper from "@/components/Inputs/FormSectionWrapper/FormSectionWrapper";
import { pluralize } from "@/utils/pluralize";
import { ActionIcon, Alert, Button, Text } from "@mantine/core";
import { MAX_PLAN_MONTHS } from "@repo/shared";
import { IconInfoCircle, IconPlus, IconTrash } from "@tabler/icons-react";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/promotion/subscription-plans/components/EditDrawer/useContainer";

const EditDrawer = () => {
  const {
    form,
    includeFields,
    canAddInclude,
    addInclude,
    removeInclude,
    orderCount,
    isFetching,
    isPending,
    isDeletePending,
    isValid,
    handleFormSubmit,
    handleDelete,
  } = useContainer();

  return (
    <EditDrawerFrame
      title="Subscription Plan"
      handleUpdate={handleFormSubmit}
      handleDelete={handleDelete}
      showDelete={orderCount === 0}
      isLoading={isFetching}
      isDeletePending={isDeletePending}
      isPending={isPending}
      isValid={isValid}
    >
      <form id="form-area" onSubmit={handleFormSubmit}>
        <div className="flex flex-col gap-4">
          {orderCount > 0 && (
            <Alert
              color="yellow"
              variant="light"
              icon={<IconInfoCircle size={20} />}
              title={`Bought in ${pluralize(orderCount, "order")}`}
            >
              <Text size="sm">
                Changes apply to new orders only. This plan can&apos;t be
                deleted; turn it off to stop selling it.
              </Text>
            </Alert>
          )}
          <FormSectionWrapper sectionTitle="Basic info">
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
          <FormSectionWrapper
            sectionTitle="What's included"
            actions={
              <Button
                variant="subtle"
                size="xs"
                leftSection={<IconPlus size={16} />}
                onClick={addInclude}
                disabled={!canAddInclude}
              >
                Add item
              </Button>
            }
          >
            <Text size="xs" c="dimmed">
              Shown with check marks on the plan card. Leave empty to show no
              list. This is text only; every plan opens all content.
            </Text>
            {includeFields.map((f, i) => (
              <div key={f.id} className="flex items-start gap-2.5">
                <CustomTextInput
                  control={form.control}
                  name={`includes.${i}.text`}
                  placeholder="e.g. All HSK mock tests"
                  className="flex-1!"
                />
                <ActionIcon
                  variant="transparent"
                  color="red"
                  mt={4}
                  aria-label={`Remove item ${i + 1}`}
                  onClick={() => removeInclude(i)}
                >
                  <IconTrash />
                </ActionIcon>
              </div>
            ))}
          </FormSectionWrapper>
          <FormSectionWrapper sectionTitle="Access and price">
            <CustomNumberInput
              control={form.control}
              name="months"
              label="Months of access"
              description="Opens every course, mock test and flashcard."
              min={1}
              max={MAX_PLAN_MONTHS}
              allowDecimal={false}
            />
            <CustomNumberInput
              control={form.control}
              name="price"
              label="Price (MMK)"
              description="For the whole period, not per month."
              thousandSeparator=","
              min={1}
              allowDecimal={false}
            />
          </FormSectionWrapper>
          <FormSectionWrapper sectionTitle="Storefront">
            <CustomSwitch
              control={form.control}
              name="isActive"
              label="On sale"
            />
            <CustomSwitch
              control={form.control}
              name="isPopular"
              label="Most popular (recommended)"
              description="Highlights this plan's card. Only one plan can have it, so turning it on here turns it off on the others."
            />
            <CustomNumberInput
              control={form.control}
              name="sortOrder"
              label="Order"
              description="Lower numbers show first."
              min={0}
              max={9999}
              allowDecimal={false}
            />
          </FormSectionWrapper>
        </div>
      </form>
    </EditDrawerFrame>
  );
};

export default EditDrawer;

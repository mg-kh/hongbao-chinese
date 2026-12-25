"use client";

import EditDrawerFrame from "@/components/EditDrawerFrame/EditDrawerFrame";
import CustomNumberInput from "@/components/Inputs/CustomNumberInput/CustomNumberInput";
import CustomTextArea from "@/components/Inputs/CustomTextArea/CustomTextArea";
import CustomTextInput from "@/components/Inputs/CustomTextInput/CustomTextInput";
import FormSectionWrapper from "@/components/Inputs/FormSectionWrapper/FormSectionWrapper";
import { REEL_LIST } from "@/constants/DashboardRoutes";
import { Link } from "@/i18n/navigation";
import { Alert, Anchor, Stack, Text } from "@mantine/core";
import { IconInfoCircle } from "@tabler/icons-react";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/assets/reel-category/components/EditDrawer/useContainer";

const EditDrawer = () => {
  const {
    form,
    reelCount,
    categoryId,
    isFetching,
    isPending,
    isDeletePending,
    isValid,
    handleFormSubmit,
    handleDelete,
  } = useContainer();

  return (
    <EditDrawerFrame
      title="Reel Category"
      handleUpdate={handleFormSubmit}
      handleDelete={handleDelete}
      showDelete={reelCount === 0}
      isLoading={isFetching}
      isDeletePending={isDeletePending}
      isPending={isPending}
      isValid={isValid}
    >
      <form id="form-area" onSubmit={handleFormSubmit}>
        <Stack>
          {reelCount > 0 && categoryId && (
            <Alert
              color="yellow"
              variant="light"
              icon={<IconInfoCircle size={20} />}
              title={`Used by ${reelCount} reel${reelCount === 1 ? "" : "s"}`}
            >
              <Text size="sm">
                To delete this category, first move its reels to another
                category or delete them.
              </Text>
              <Anchor
                component={Link}
                href={`${REEL_LIST}?categoryId=${categoryId}`}
                size="sm"
                fw={600}
                mt={6}
                display="inline-block"
              >
                View these reels
              </Anchor>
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
            <CustomNumberInput
              control={form.control}
              name="sortOrder"
              label="Order"
              description="Lower numbers show first on the reels page."
              min={0}
              max={9999}
              allowDecimal={false}
            />
          </FormSectionWrapper>
        </Stack>
      </form>
    </EditDrawerFrame>
  );
};

export default EditDrawer;

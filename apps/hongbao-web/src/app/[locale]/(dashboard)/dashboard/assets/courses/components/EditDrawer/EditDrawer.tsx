"use client";

import EditDrawerFrame from "@/components/EditDrawerFrame/EditDrawerFrame";
import CustomImageUpload from "@/components/Inputs/CustomImageUpload/CustomImageUpload";
import CustomSwitch from "@/components/Inputs/CustomSwitch/CustomSwitch";
import CustomRichTextEditor from "@/components/Inputs/CustomRichTextEditor/CustomRichTextEditor";
import CustomTextInput from "@/components/Inputs/CustomTextInput/CustomTextInput";
import DropDownInput from "@/components/Inputs/DropDownInput/DropDownInput";
import FormSectionWrapper from "@/components/Inputs/FormSectionWrapper/FormSectionWrapper";
import { ActionIcon, Button, Flex, Stack, Text } from "@mantine/core";
import { IconPlus, IconTrash } from "@tabler/icons-react";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/assets/courses/components/EditDrawer/useContianer";
import CustomNumberInput from "@/components/Inputs/CustomNumberInput/CustomNumberInput";
import ResourceItem from "@/app/[locale]/(dashboard)/dashboard/assets/courses/components/EditDrawer/components/ResourceItem/ResourceItem";
import { emptyCourseResource } from "@/app/[locale]/(dashboard)/dashboard/assets/courses/components/EditDrawer/course-form-schema";

const EditDrawer = () => {
  const {
    handleFormSubmit,
    handleDelete,
    form,
    fields,
    append,
    remove,
    resourceFields,
    appendResource,
    removeResource,
    categoryDropdownData,
    categoryDropdownDataLoading,
    isFetching,
    isPending,
    isDeletePending,
    isValid,
  } = useContainer();
  return (
    <EditDrawerFrame
      title="Course Builder"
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
          {/* Basic info */}
          <FormSectionWrapper sectionTitle="Basic info">
            <CustomImageUpload
              control={form.control}
              name="imageUrl"
              label="Cover image (optional)"
              description="Shown on the course card. A 16:9 image works best."
            />
            <CustomTextInput
              control={form.control}
              name="title"
              label="Title"
            />
            <CustomRichTextEditor
              control={form.control}
              name="description"
              label="Description"
              commands={["bold", "link", "bulletList", "orderedList"]}
            />
            <CustomRichTextEditor
              control={form.control}
              name="descriptionDetail"
              label="Description detail (enrolled students only)"
              commands={["bold", "link", "bulletList", "orderedList"]}
            />
            <DropDownInput
              control={form.control}
              name="categoryId"
              data={categoryDropdownData}
              isLoading={categoryDropdownDataLoading}
              label="Category"
            />
          </FormSectionWrapper>
          {/* Announcement */}
          <FormSectionWrapper sectionTitle="Announcement">
            <Text size="xs" c="dimmed">
              Optional. Shown to enrolled students above the course poster on
              the learn page once the switch below is on.
            </Text>
            <CustomRichTextEditor
              control={form.control}
              name="announcement"
              commands={["bold", "link", "bulletList", "orderedList"]}
            />
            <CustomSwitch
              control={form.control}
              name="showAnnouncement"
              label="Show announcement to students"
            />
          </FormSectionWrapper>
          {/* Pricing */}
          <FormSectionWrapper sectionTitle="Pricing">
            <CustomNumberInput
              control={form.control}
              name="price"
              thousandSeparator=","
              label="Price"
            />
            <CustomNumberInput
              control={form.control}
              name="perTime"
              label="Per time"
            />
          </FormSectionWrapper>
          {/* Assets */}
          <FormSectionWrapper sectionTitle="Assets">
            {fields?.map((f, i) => {
              return (
                <Flex key={f.id} gap={10}>
                  <CustomTextInput
                    control={form.control}
                    name={`includedAssets.${i}.text`}
                    placeholder="Assets"
                    className="flex-1!"
                  />
                  {i === fields.length - 1 ? (
                    <ActionIcon
                      onClick={() => {
                        append({
                          text: "",
                        });
                      }}
                      variant="transparent"
                    >
                      <IconPlus />
                    </ActionIcon>
                  ) : (
                    <ActionIcon
                      onClick={() => {
                        remove(i);
                      }}
                      variant="transparent"
                      color="red"
                    >
                      <IconTrash />
                    </ActionIcon>
                  )}
                </Flex>
              );
            })}
          </FormSectionWrapper>
          {/* Resources */}
          <FormSectionWrapper
            sectionTitle="Resources"
            actions={
              <Button
                variant="subtle"
                size="xs"
                leftSection={<IconPlus size={16} />}
                onClick={() => appendResource(emptyCourseResource())}
              >
                Add resource
              </Button>
            }
          >
            {resourceFields.length ? (
              <Stack gap={10}>
                {resourceFields.map((f, i) => (
                  <ResourceItem
                    key={f.id}
                    form={form}
                    index={i}
                    onRemove={removeResource}
                  />
                ))}
              </Stack>
            ) : (
              <Text size="sm" c="dimmed">
                No resources yet. Add worksheets, slides or other files for
                students to download.
              </Text>
            )}
          </FormSectionWrapper>
          {/* Others */}
          <FormSectionWrapper sectionTitle="Others">
            <CustomSwitch
              control={form.control}
              name="isFree"
              label="Is free course?"
            />
            <CustomSwitch
              control={form.control}
              name="published"
              label="Is published?"
            />
          </FormSectionWrapper>
        </Stack>
      </form>
    </EditDrawerFrame>
  );
};

export default EditDrawer;

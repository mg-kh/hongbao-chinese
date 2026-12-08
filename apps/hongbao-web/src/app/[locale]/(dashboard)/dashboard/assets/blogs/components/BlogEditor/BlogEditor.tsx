"use client";

import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import CustomRichTextEditor from "@/components/Inputs/CustomRichTextEditor/CustomRichTextEditor";
import CustomSwitch from "@/components/Inputs/CustomSwitch/CustomSwitch";
import CustomTextArea from "@/components/Inputs/CustomTextArea/CustomTextArea";
import CustomTextInput from "@/components/Inputs/CustomTextInput/CustomTextInput";
import DropDownInput from "@/components/Inputs/DropDownInput/DropDownInput";
import FormSectionWrapper from "@/components/Inputs/FormSectionWrapper/FormSectionWrapper";
import LoaderComponent from "@/components/LoaderComponent/LoaderComponent";
import DeleteDialog from "@/components/Modals/DeleteDialog/DeleteDialog";
import { BLOG_LIST, DASHBOARD } from "@/constants/DashboardRoutes";
import { Group, Stack } from "@mantine/core";
import { useWatch } from "react-hook-form";
import useBlogCategories from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useBlogCategories";
import useBlogSubCategories from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useBlogSubCategories";
import BlogAudioField from "@/app/[locale]/(dashboard)/dashboard/assets/blogs/components/BlogEditor/components/BlogAudioField/BlogAudioField";
import CoverImagePreview from "@/app/[locale]/(dashboard)/dashboard/assets/blogs/components/BlogEditor/components/CoverImagePreview/CoverImagePreview";
import EditorFooter from "@/app/[locale]/(dashboard)/dashboard/assets/blogs/components/BlogEditor/components/EditorFooter/EditorFooter";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/assets/blogs/components/BlogEditor/useContainer";

const BlogEditor = () => {
  const {
    form,
    isEdit,
    isLoading,
    isPending,
    isDeletePending,
    deleteOpened,
    openDelete,
    closeDelete,
    handleDelete,
    handleFormSubmit,
    markSlugTouched,
    goToList,
  } = useContainer();
  const { blogCategoryDropdownData, isLoading: isCategoriesLoading } =
    useBlogCategories();
  const { control } = form;
  const categoryId = useWatch({ control, name: "categoryId" });
  const { blogSubCategoryDropdownData, isLoading: isSubCategoriesLoading } =
    useBlogSubCategories(categoryId);

  return (
    <Stack p={10} className="min-h-[calc(100vh-60px)]">
      <Group justify="space-between">
        <CustomBreadCrumb
          title={isEdit ? "Edit Blog" : "New Blog"}
          links={[
            { label: "Dashboard", href: DASHBOARD, isActive: true },
            { label: "Blogs", href: BLOG_LIST, isActive: true },
            { label: isEdit ? "Edit" : "New", href: "", isActive: false },
          ]}
        />
      </Group>

      {isLoading ? (
        <LoaderComponent />
      ) : (
        <form id="blog-form" onSubmit={handleFormSubmit} className="flex-1">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
            <FormSectionWrapper sectionTitle="Content">
              <CustomTextInput
                control={control}
                name="title"
                label="Title"
                withAsterisk
              />
              <CustomRichTextEditor
                control={control}
                name="content"
                label="Body"
                minHeight={480}
              />
            </FormSectionWrapper>

            <Stack gap={16}>
              <FormSectionWrapper sectionTitle="Settings">
                <CustomTextInput
                  control={control}
                  name="slug"
                  label="Slug"
                  description="Used in the URL: /blogs/your-slug"
                  placeholder="measure-words-guide"
                  withAsterisk
                  onInput={markSlugTouched}
                />
                <DropDownInput
                  control={control}
                  name="categoryId"
                  label="Category"
                  placeholder="Select a category"
                  data={blogCategoryDropdownData}
                  isLoading={isCategoriesLoading}
                  searchable
                  nothingFoundMessage="No categories - create one under Blog Categories"
                  withAsterisk
                />
                <DropDownInput
                  control={control}
                  name="subCategoryId"
                  label="Sub-category"
                  placeholder={
                    categoryId
                      ? "Select a sub-category (optional)"
                      : "Select a category first"
                  }
                  data={blogSubCategoryDropdownData}
                  isLoading={isSubCategoriesLoading}
                  disabled={!categoryId}
                  searchable
                  clearable
                  nothingFoundMessage="No sub-categories - create one under Blog Sub-categories"
                />
                <CustomTextArea
                  control={control}
                  name="excerpt"
                  label="Excerpt"
                  description="Short summary shown on blog cards (max 500 characters)"
                  maxLength={500}
                  withAsterisk
                />
                <CoverImagePreview control={control} />
                <BlogAudioField form={form} />
                <CustomSwitch
                  control={control}
                  name="published"
                  label="Published"
                  description="Drafts are only visible in the dashboard"
                />
              </FormSectionWrapper>
            </Stack>
          </div>

          <EditorFooter
            isEdit={isEdit}
            isPending={isPending}
            onCancel={goToList}
            onDelete={openDelete}
          />
        </form>
      )}

      <DeleteDialog
        opened={deleteOpened}
        onClose={closeDelete}
        isLoading={isDeletePending}
        title="Delete blog"
        description="Are you sure you want to delete this blog post? This action cannot be undone."
        handleConfirm={handleDelete}
      />
    </Stack>
  );
};

export default BlogEditor;

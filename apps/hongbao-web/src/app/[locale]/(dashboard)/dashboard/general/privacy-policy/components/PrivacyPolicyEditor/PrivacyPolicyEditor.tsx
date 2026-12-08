"use client";

import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import CustomRichTextEditor from "@/components/Inputs/CustomRichTextEditor/CustomRichTextEditor";
import {
  ALL_RICH_TEXT_EDITOR_COMMANDS,
  RichTextEditorCommand,
} from "@/components/Inputs/CustomRichTextEditor/types/richTextEditor.type";
import FormSectionWrapper from "@/components/Inputs/FormSectionWrapper/FormSectionWrapper";
import LoaderComponent from "@/components/LoaderComponent/LoaderComponent";
import { DASHBOARD } from "@/constants/DashboardRoutes";
import { formatBlogDate } from "@/utils/formatBlogDate";
import {
  Anchor,
  Button,
  Flex,
  Group,
  SegmentedControl,
  Stack,
  Text,
} from "@mantine/core";
import { IconExternalLink } from "@tabler/icons-react";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/general/privacy-policy/components/PrivacyPolicyEditor/useContainer";

// Blog-only tools (ads, audio, PDFs, Chinese annotations) don't belong in a
// legal document.
const EXCLUDED_COMMANDS: RichTextEditorCommand[] = [
  "advertisement",
  "audio",
  "pdf",
  "ruby",
  "annotation",
];
const POLICY_COMMANDS = ALL_RICH_TEXT_EDITOR_COMMANDS.filter(
  (c) => !EXCLUDED_COMMANDS.includes(c),
);

const LOCALE_OPTIONS = [
  { value: "en", label: "English" },
  { value: "mm", label: "Myanmar" },
];

const PrivacyPolicyEditor = () => {
  const {
    form,
    locale,
    changeLocale,
    updatedAt,
    isLoading,
    isPending,
    isDirty,
    handleFormSubmit,
  } = useContainer();

  return (
    <Stack p={10} className="min-h-[calc(100vh-60px)]">
      <Group justify="space-between">
        <CustomBreadCrumb
          title="Privacy Policy"
          links={[
            { label: "Dashboard", href: DASHBOARD, isActive: true },
            { label: "Privacy Policy", href: "", isActive: false },
          ]}
        />
        <Anchor
          href={`/${locale}/privacy-policy`}
          target="_blank"
          rel="noopener noreferrer"
          size="sm"
          className="inline-flex! items-center! gap-1!"
        >
          View public page
          <IconExternalLink size={14} />
        </Anchor>
      </Group>

      <form
        id="privacy-policy-form"
        onSubmit={handleFormSubmit}
        className="flex flex-1 flex-col"
      >
        <FormSectionWrapper
          sectionTitle="Content"
          actions={
            <SegmentedControl
              value={locale}
              onChange={changeLocale}
              data={LOCALE_OPTIONS}
              disabled={isPending}
            />
          }
        >
          <Text size="xs" c="dimmed" mb={8}>
            Shown on the public Privacy Policy page for the selected language.
            Leave it empty to show the built-in default text.
          </Text>
          {isLoading ? (
            <LoaderComponent />
          ) : (
            <CustomRichTextEditor
              // Remount per language so the editor's undo history doesn't
              // carry over from the other document.
              key={locale}
              control={form.control}
              name="content"
              minHeight={640}
              commands={POLICY_COMMANDS}
            />
          )}
        </FormSectionWrapper>

        <Flex
          bg="var(--hb-surface)"
          align="center"
          justify="space-between"
          className="sticky! bottom-0! z-10 mt-4!"
          p={15}
          gap={20}
          bdrs={15}
        >
          <Text size="sm" c="dimmed">
            {updatedAt
              ? `Last saved ${formatBlogDate(updatedAt)}`
              : "Not saved yet"}
          </Text>
          <Button
            size="lg"
            type="submit"
            form="privacy-policy-form"
            loading={isPending}
            disabled={!isDirty || isLoading}
          >
            Save
          </Button>
        </Flex>
      </form>
    </Stack>
  );
};

export default PrivacyPolicyEditor;

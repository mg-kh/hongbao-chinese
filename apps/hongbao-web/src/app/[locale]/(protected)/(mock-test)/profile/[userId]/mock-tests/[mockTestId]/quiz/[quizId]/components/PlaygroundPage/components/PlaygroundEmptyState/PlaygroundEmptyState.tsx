import { Link } from "@/i18n/navigation";
import { Button, Paper, Text } from "@mantine/core";
import { ArrowLeftIcon, SealQuestionIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  title: string;
  description: string;
  backHref: string;
}

/** Shown when the question set is missing or has no questions. */
const PlaygroundEmptyState: React.FC<Props> = ({
  title,
  description,
  backHref,
}) => {
  const t = useTranslations("MockTestPlay");

  return (
    <div className="flex! w-full! justify-center! py-10! sm:py-20!">
      <Paper
        withBorder
        bdrs={20}
        className="w-full! max-w-md! border-dashed! border-gray-300! bg-gray-50/70! p-6! sm:p-9!"
      >
        <div className="flex! flex-col! items-center! gap-3.5! text-center!">
          <div className="flex! h-14! w-14! items-center! justify-center! rounded-2xl! bg-hongbao-red-50! text-hongbao-red-600! dark:text-night-red!">
            <SealQuestionIcon size={28} weight="fill" />
          </div>
          <Text fw={800} size="lg" c="gray.8">
            {title}
          </Text>
          <Text size="sm" c="gray.6" className="leading-relaxed!">
            {description}
          </Text>
          <Button
            component={Link}
            href={backHref}
            variant="subtle"
            color="gray"
            radius="md"
            fullWidth
            leftSection={<ArrowLeftIcon size={14} />}
          >
            {t("back_to_sets")}
          </Button>
        </div>
      </Paper>
    </div>
  );
};

export default PlaygroundEmptyState;

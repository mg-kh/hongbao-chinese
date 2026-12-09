import { Button } from "@mantine/core";
import { EyeIcon, EyeSlashIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";

interface Props {
  hidden: boolean;
  onToggle: () => void;
  className?: string;
}

/** Shows / hides the pinyin printed above annotated Chinese words. */
const PinyinToggle: React.FC<Props> = ({ hidden, onToggle, className }) => {
  const t = useTranslations("Blogs.DetailPage");

  return (
    <Button
      onClick={onToggle}
      aria-pressed={hidden}
      variant={hidden ? "filled" : "light"}
      color="hongbao-red"
      radius="md"
      size="sm"
      leftSection={
        hidden ? (
          <EyeIcon size={16} weight="bold" />
        ) : (
          <EyeSlashIcon size={16} weight="bold" />
        )
      }
      className={className}
    >
      {hidden ? t("show_pinyin") : t("hide_pinyin")}
    </Button>
  );
};

export default PinyinToggle;

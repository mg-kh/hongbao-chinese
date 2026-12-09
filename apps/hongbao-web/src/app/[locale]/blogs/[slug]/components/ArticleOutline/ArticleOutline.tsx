import { Collapse, Text, UnstyledButton } from "@mantine/core";
import { CaretDownIcon, ListBulletsIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { ArticleOutlineItem } from "@/app/[locale]/blogs/[slug]/utils/buildArticleOutline";
import OutlineList from "@/app/[locale]/blogs/[slug]/components/ArticleOutline/components/OutlineList/OutlineList";
import useContainer from "@/app/[locale]/blogs/[slug]/components/ArticleOutline/useContainer";

interface Props {
  items: ArticleOutlineItem[];
  /** `sidebar`: sticky column next to the article (desktop).
   *  `inline`: collapsible panel above the article (mobile/tablet). */
  variant: "sidebar" | "inline";
  className?: string;
}

/** "On this page" map of the post's Title, Subtitle and Heading 1-3 blocks. */
const ArticleOutline: React.FC<Props> = ({ items, variant, className }) => {
  const t = useTranslations("Blogs.DetailPage");
  const { opened, toggle, close } = useContainer();

  if (items.length === 0) return null;

  if (variant === "sidebar") {
    return (
      <nav
        aria-label={t("on_this_page")}
        className={`overflow-y-auto! ${className ?? ""}`}
      >
        <Text className="mb-3! flex! items-center! gap-2! text-[0.68rem]! font-semibold! uppercase! tracking-[0.18em]! text-hongbao-gold-800! dark:text-night-gold!">
          <ListBulletsIcon size={14} weight="bold" />
          {t("on_this_page")}
        </Text>
        <div className="border-l! border-hongbao-gold-200/80! pl-2! dark:border-white/10!">
          <OutlineList items={items} />
        </div>
      </nav>
    );
  }

  return (
    <nav
      aria-label={t("on_this_page")}
      className={`rounded-2xl! border! border-hongbao-gold-200/80! bg-hongbao-cream-50/60! dark:border-white/10! dark:bg-white/[0.03]! ${className ?? ""}`}
    >
      <UnstyledButton
        onClick={toggle}
        aria-expanded={opened}
        className="flex! w-full! items-center! justify-between! gap-3! px-4! py-3!"
      >
        <span className="flex! items-center! gap-2! text-sm! font-semibold! text-gray-800!">
          <ListBulletsIcon size={16} weight="bold" />
          {t("on_this_page")}
        </span>
        <CaretDownIcon
          size={14}
          weight="bold"
          className={`transition-transform! ${opened ? "rotate-180!" : ""}`}
        />
      </UnstyledButton>
      <Collapse expanded={opened}>
        <div className="px-2! pb-3!">
          <OutlineList items={items} onNavigate={close} />
        </div>
      </Collapse>
    </nav>
  );
};

export default ArticleOutline;

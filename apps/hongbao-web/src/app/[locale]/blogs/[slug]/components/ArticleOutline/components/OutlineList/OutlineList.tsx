import { TableOfContents } from "@mantine/core";
import { ArticleOutlineItem } from "@/app/[locale]/blogs/[slug]/utils/buildArticleOutline";
import useContainer from "@/app/[locale]/blogs/[slug]/components/ArticleOutline/components/OutlineList/useContainer";

interface Props {
  items: ArticleOutlineItem[];
  /** Called after an entry is clicked (e.g. to close the mobile panel). */
  onNavigate?: () => void;
}

/** Clickable outline; the entry for the section being read is highlighted. */
const OutlineList: React.FC<Props> = ({ items, onNavigate }) => {
  const { scrollSpyOptions, handleSelect } = useContainer(onNavigate);

  return (
    <TableOfContents
      variant="light"
      color="hongbao-red"
      size="sm"
      radius="md"
      depthOffset={14}
      initialData={items}
      scrollSpyOptions={scrollSpyOptions}
      getControlProps={({ data, active }) => ({
        onClick: () => handleSelect(data.id),
        children: data.value,
        title: data.value,
        "aria-current": active ? "location" : undefined,
        className: `line-clamp-2! text-left! ${
          data.depth === 1 ? "font-semibold!" : ""
        } ${active ? "" : "text-gray-600!"}`,
      })}
    />
  );
};

export default OutlineList;

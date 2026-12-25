import { OUTLINE_TARGET_SELECTOR } from "@/app/[locale]/blogs/[slug]/utils/buildArticleOutline";

// Header height (80px) plus breathing room - a heading counts as "current"
// once it reaches this line, matching the CSS scroll-margin-top.
const ACTIVE_OFFSET = 110;

const scrollSpyOptions = {
  selector: OUTLINE_TARGET_SELECTOR,
  offset: ACTIVE_OFFSET,
  getDepth: (element: HTMLElement) => Number(element.dataset.outlineDepth) || 2,
  getValue: (element: HTMLElement) => element.textContent?.trim() ?? "",
};

const useContainer = (onNavigate?: () => void) => {
  const handleSelect = (id: string) => {
    const node = document.getElementById(id);
    if (!node) return;
    node.scrollIntoView({ behavior: "smooth", block: "start" });
    // Shareable link to the section, without adding a history entry per click.
    window.history.replaceState(null, "", `#${encodeURIComponent(id)}`);
    onNavigate?.();
  };

  return { scrollSpyOptions, handleSelect };
};

export default useContainer;

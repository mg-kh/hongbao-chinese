import type { SlashCommandItem } from "@/components/Inputs/CustomRichTextEditor/extensions/slashCommandItems";
import { Ref, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";

export interface SlashCommandMenuRef {
  onKeyDown: (event: KeyboardEvent) => boolean;
}

interface Params {
  items: SlashCommandItem[];
  command: (item: SlashCommandItem) => void;
  ref?: Ref<SlashCommandMenuRef>;
}

const useContainer = ({ items, command, ref }: Params) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  // Grouped for rendering, while each item keeps its flat index so keyboard
  // navigation walks straight through the groups.
  const groups = useMemo(() => {
    const map = new Map<string, { item: SlashCommandItem; index: number }[]>();
    items.forEach((item, index) => {
      const group = map.get(item.group) ?? [];
      group.push({ item, index });
      map.set(item.group, group);
    });
    return Array.from(map, ([name, entries]) => ({ name, entries }));
  }, [items]);

  // Restart from the top whenever the query narrows/changes the list
  // (adjusting state during render instead of in an effect).
  const [prevItems, setPrevItems] = useState(items);
  if (prevItems !== items) {
    setPrevItems(items);
    setSelectedIndex(0);
  }

  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-index="${selectedIndex}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [selectedIndex]);

  const selectItem = (index: number) => {
    const item = items[index];
    if (item) command(item);
  };

  useImperativeHandle(ref, () => ({
    onKeyDown: (event) => {
      if (!items.length) return false;

      if (event.key === "ArrowUp") {
        setSelectedIndex((i) => (i + items.length - 1) % items.length);
        return true;
      }
      if (event.key === "ArrowDown") {
        setSelectedIndex((i) => (i + 1) % items.length);
        return true;
      }
      if (event.key === "Enter" || event.key === "Tab") {
        selectItem(selectedIndex);
        return true;
      }
      return false;
    },
  }));

  return {
    groups,
    listRef,
    selectedIndex,
    setSelectedIndex,
    selectItem,
  };
};

export default useContainer;

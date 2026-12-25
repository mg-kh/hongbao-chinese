import type { SlashCommandItem } from "@/components/Inputs/CustomRichTextEditor/extensions/slashCommandItems";
import { Paper, Text, ThemeIcon, UnstyledButton } from "@mantine/core";
import React, { Ref } from "react";
import useContainer, { SlashCommandMenuRef } from "@/components/Inputs/CustomRichTextEditor/extensions/components/SlashCommandMenu/useContainer";

export type { SlashCommandMenuRef };

interface Props {
  items: SlashCommandItem[];
  command: (item: SlashCommandItem) => void;
  ref?: Ref<SlashCommandMenuRef>;
}

const SlashCommandMenu: React.FC<Props> = ({ items, command, ref }) => {
  const { groups, listRef, selectedIndex, setSelectedIndex, selectItem } =
    useContainer({ items, command, ref });

  return (
    <Paper
      ref={listRef}
      shadow="md"
      radius="md"
      withBorder
      className="max-h-80 w-72 overflow-y-auto p-1"
      // Keep focus (and the "/query" selection) in the editor while clicking.
      onMouseDown={(event) => event.preventDefault()}
    >
      {items.length === 0 ? (
        <Text size="sm" c="dimmed" className="px-3 py-2">
          No results
        </Text>
      ) : (
        groups.map((group) => (
          <div key={group.name} className="py-1">
            <Text size="xs" fw={600} c="dimmed" className="px-2 pb-1">
              {group.name}
            </Text>
            {group.entries.map(({ item, index }) => {
              const ItemIcon = item.icon;
              const isSelected = index === selectedIndex;

              return (
                <UnstyledButton
                  key={item.title}
                  data-index={index}
                  onClick={() => selectItem(index)}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className="flex w-full items-center gap-3 rounded-sm px-2 py-1.5"
                  bg={isSelected ? "var(--mantine-color-default-hover)" : undefined}
                >
                  <ThemeIcon variant="default" size={36} radius="sm">
                    <ItemIcon size={16} />
                  </ThemeIcon>
                  <div className="min-w-0">
                    <Text size="sm" fw={500} truncate>
                      {item.title}
                    </Text>
                    <Text size="xs" c="dimmed" truncate>
                      {item.description}
                    </Text>
                  </div>
                </UnstyledButton>
              );
            })}
          </div>
        ))
      )}
    </Paper>
  );
};

export default SlashCommandMenu;

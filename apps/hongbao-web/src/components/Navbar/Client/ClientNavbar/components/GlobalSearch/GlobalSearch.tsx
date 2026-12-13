"use client";

import SearchResultItem from "@/components/Navbar/Client/ClientNavbar/components/GlobalSearch/components/SearchResultItem/SearchResultItem";
import useContainer from "@/components/Navbar/Client/ClientNavbar/components/GlobalSearch/useContainer";
import {
  Box,
  CloseButton,
  Group,
  Kbd,
  Loader,
  Modal,
  ScrollArea,
  Stack,
  Text,
  TextInput,
} from "@mantine/core";
import { IconMoodEmpty, IconSearch } from "@tabler/icons-react";
import { useTranslations } from "next-intl";

/**
 * Spotlight-style global search for the client navbar: courses, mock tests,
 * flashcards and blogs in one list, grouped by type. Render once; open it
 * with `SearchTrigger` or ⌘K / Ctrl+K. ↑/↓ move, Enter opens, Esc closes.
 */
const GlobalSearch: React.FC = () => {
  const t = useTranslations("Navbar.GlobalSearch");
  const {
    opened,
    handleClose,
    query,
    setQuery,
    debounced,
    isLoading,
    isError,
    isEmpty,
    groups,
    activeIndex,
    setActiveIndex,
    select,
    onInputKeyDown,
    listRef,
  } = useContainer();

  let index = -1;

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      withCloseButton={false}
      size={640}
      radius={20}
      padding={0}
      yOffset="10vh"
      transitionProps={{ transition: "pop", duration: 150 }}
      overlayProps={{ backgroundOpacity: 0.35, blur: 4 }}
      classNames={{ content: "hb-glass-dropdown overflow-hidden!" }}
      aria-label={t("aria_label")}
    >
      <TextInput
        data-autofocus
        value={query}
        onChange={(e) => setQuery(e.currentTarget.value)}
        onKeyDown={onInputKeyDown}
        placeholder={t("placeholder")}
        size="lg"
        variant="unstyled"
        role="combobox"
        aria-expanded
        aria-controls="global-search-list"
        aria-activedescendant={
          groups.length ? `global-search-item-${activeIndex}` : undefined
        }
        leftSection={<IconSearch size={20} className="text-gray-500!" />}
        rightSectionWidth={isLoading ? 76 : 44}
        rightSection={
          <Group gap={6} wrap="nowrap">
            {isLoading && <Loader size={16} color="hongbao-red" />}
            <CloseButton aria-label={t("close")} onClick={handleClose} />
          </Group>
        }
        classNames={{
          root: "border-b! border-gray-100! dark:border-white/10!",
          input: "h-14! text-base!",
        }}
      />

      <ScrollArea.Autosize mah="min(60vh, 520px)" type="auto">
        <Box
          ref={listRef}
          id="global-search-list"
          role="listbox"
          p={8}
          aria-busy={isLoading}
        >
          {isError ? (
            <Text size="sm" c="gray.6" ta="center" py={32}>
              {t("error")}
            </Text>
          ) : isEmpty ? (
            <Stack align="center" gap={6} py={32} px={16}>
              <IconMoodEmpty size={32} className="text-gray-400!" />
              <Text fw={600} size="sm" ta="center">
                {t("no_results", { query: debounced })}
              </Text>
              <Text size="xs" c="gray.6" ta="center">
                {t("no_results_hint")}
              </Text>
            </Stack>
          ) : (
            groups.map((group) => (
              <Box key={group.key} role="group" mb={4}>
                <Text
                  size="10px"
                  fw={700}
                  c="gray.5"
                  className="uppercase! tracking-[0.14em]! px-3! pt-2! pb-1!"
                >
                  {t(group.labelKey)}
                </Text>
                {group.items.map((item) => {
                  index += 1;
                  const i = index;
                  return (
                    <SearchResultItem
                      key={item.key}
                      item={item}
                      title={
                        item.type === "link"
                          ? t(item.title as "shop" | "reading_blogs" | "games")
                          : item.title
                      }
                      index={i}
                      active={i === activeIndex}
                      highlight={debounced}
                      onSelect={() => select(item)}
                      onHover={() => setActiveIndex(i)}
                    />
                  );
                })}
              </Box>
            ))
          )}
        </Box>
      </ScrollArea.Autosize>

      {/* keyboard legend; touch users don't need it */}
      <Group
        gap={16}
        px={16}
        py={10}
        className="hidden! sm:flex! border-t! border-gray-100! dark:border-white/10!"
      >
        <Group gap={4}>
          <Kbd size="xs">↑</Kbd>
          <Kbd size="xs">↓</Kbd>
          <Text size="xs" c="gray.6">
            {t("hint_navigate")}
          </Text>
        </Group>
        <Group gap={4}>
          <Kbd size="xs">↵</Kbd>
          <Text size="xs" c="gray.6">
            {t("hint_open")}
          </Text>
        </Group>
        <Group gap={4}>
          <Kbd size="xs">Esc</Kbd>
          <Text size="xs" c="gray.6">
            {t("hint_close")}
          </Text>
        </Group>
      </Group>
    </Modal>
  );
};

export default GlobalSearch;

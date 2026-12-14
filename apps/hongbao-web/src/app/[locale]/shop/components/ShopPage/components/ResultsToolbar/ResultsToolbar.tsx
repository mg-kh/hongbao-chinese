"use client";

import SortMenu from "@/app/[locale]/shop/components/ShopPage/components/ResultsToolbar/components/SortMenu/SortMenu";
import {
  ShopSort,
  TAppliedFilter,
} from "@/app/[locale]/shop/components/ShopPage/useContainer";
import { Button, Pill, Text, TextInput, UnstyledButton } from "@mantine/core";
import {
  MagnifyingGlassIcon,
  SlidersHorizontalIcon,
  XIcon,
} from "@phosphor-icons/react";
import { useTranslations } from "next-intl";

interface Props {
  total: number;
  /** Mobile only: the sidebar search lives in the drawer below lg. */
  search: string;
  setSearch: (v: string) => void;
  sort: ShopSort;
  setSort: (s: ShopSort) => void;
  appliedFilters: TAppliedFilter[];
  clearFilters: () => void;
  /** Opens the mobile filter sheet (button hidden on lg+). */
  openDrawer: () => void;
  /** Mobile one-tap filter chips, pinned with the sort/filter row. */
  quickFilters?: React.ReactNode;
}

/** Above the product grid: result count, sort, and removable applied-filter chips. */
const ResultsToolbar: React.FC<Props> = ({
  total,
  search,
  setSearch,
  sort,
  setSort,
  appliedFilters,
  clearFilters,
  openDrawer,
  quickFilters,
}) => {
  const t = useTranslations("Shop.ResultsToolbar");
  const tFilters = useTranslations("Shop.Filters");

  return (
    // A fragment, not a wrapper: the sticky row needs the tall results column
    // as its parent, or it would stop sticking after the toolbar.
    <>
      <TextInput
        value={search}
        onChange={(e) => setSearch(e.currentTarget.value)}
        placeholder={tFilters("search_placeholder")}
        aria-label={tFilters("search_placeholder")}
        radius="xl"
        size="sm"
        type="search"
        className="mb-1! lg:hidden!"
        leftSection={<MagnifyingGlassIcon size={15} />}
        rightSection={
          search ? (
            <UnstyledButton
              onClick={() => setSearch("")}
              aria-label={tFilters("clear_search")}
              className="flex! text-gray-400! hover:text-gray-700!"
            >
              <XIcon size={14} weight="bold" />
            </UnstyledButton>
          ) : null
        }
      />

      {/* Pinned under the navbar on mobile so filter and sort stay in reach
          while scrolling a long list; a plain row on desktop. */}
      <div className="sticky! top-20! z-20! -mx-3! mb-3! flex! flex-col! gap-2.5! border-b! border-gray-200! bg-(--mantine-color-gray-0)/95! px-3! py-2.5! backdrop-blur-md! sm:-mx-6! sm:px-6! lg:static! lg:mx-0! lg:border-0! lg:bg-transparent! lg:p-0! lg:backdrop-blur-none!">
        {quickFilters && <div className="lg:hidden!">{quickFilters}</div>}
        <div className="flex! items-center! justify-between! gap-2!">
          <Text size="sm" fw={600} className="text-gray-700!">
            {t("results", { count: total })}
          </Text>

          <div className="flex! items-center! gap-2!">
            <Button
              onClick={openDrawer}
              variant="default"
              radius="xl"
              size="xs"
              className="lg:hidden!"
              leftSection={<SlidersHorizontalIcon size={14} weight="bold" />}
            >
              {t("filters")}
              {appliedFilters.length > 0 ? ` (${appliedFilters.length})` : ""}
            </Button>
            <SortMenu sort={sort} setSort={setSort} />
          </div>
        </div>
      </div>

      {appliedFilters.length > 0 && (
        <div className="mb-4! flex! flex-wrap! items-center! gap-2!">
          {appliedFilters.map((f) => (
            <Pill
              key={f.key}
              withRemoveButton
              onRemove={f.remove}
              removeButtonProps={{
                "aria-label": t("remove_filter", { label: f.label }),
              }}
              size="md"
              className="bg-hongbao-red-50! font-semibold! text-hongbao-red-700! dark:text-night-red!"
            >
              {f.label}
            </Pill>
          ))}
          <button
            type="button"
            onClick={clearFilters}
            className="text-xs! font-semibold! text-gray-500! underline-offset-2! hover:text-hongbao-red-600! dark:hover:text-night-red! hover:underline! cursor-pointer!"
          >
            {t("clear_all")}
          </button>
        </div>
      )}
    </>
  );
};

export default ResultsToolbar;

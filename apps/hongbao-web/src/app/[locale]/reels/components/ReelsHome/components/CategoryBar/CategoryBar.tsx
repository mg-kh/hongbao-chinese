"use client";

import { TReelCategory } from "@/types/reel.type";
import { cn } from "@/utils/cn";
import { Drawer, ScrollArea, TextInput } from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import {
  CaretDownIcon,
  CheckIcon,
  FunnelSimpleIcon,
  MagnifyingGlassIcon,
} from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import useContainer from "@/app/[locale]/reels/components/ReelsHome/components/CategoryBar/useContainer";

interface Props {
  categories: TReelCategory[];
  categoryId?: string;
  onSelect: (id?: string) => void;
}

/**
 * Category picker that scales to many categories: one button naming the
 * current choice, opening a searchable sheet of every category.
 */
const CategoryBar: React.FC<Props> = ({ categories, categoryId, onSelect }) => {
  const t = useTranslations("Reels");
  const isDesktop = useMediaQuery("(min-width: 48em)");
  const {
    selectedName,
    sheetOpen,
    openSheet,
    closeSheet,
    search,
    setSearch,
    filtered,
  } = useContainer(categories, categoryId);

  const pick = (id?: string) => {
    onSelect(id);
    closeSheet();
  };

  return (
    <div className="flex items-center justify-end">
      <button
        type="button"
        onClick={openSheet}
        aria-haspopup="dialog"
        className={cn(
          "flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
          selectedName
            ? "border-hongbao-red-500 bg-hongbao-red-50 text-hongbao-red-700 dark:bg-white/5 dark:text-night-red"
            : "border-gray-200 bg-white text-[#2a1416] hover:border-hongbao-red-200 hover:bg-hongbao-red-50 dark:border-white/10 dark:bg-white/5 dark:text-gray-200 dark:hover:bg-white/10",
        )}
      >
        <FunnelSimpleIcon
          size={16}
          weight="bold"
          className="text-hongbao-red-500"
        />
        <span className="max-w-[60vw] truncate">
          {selectedName ?? t("filter_by_category")}
        </span>
        <CaretDownIcon size={14} weight="bold" />
      </button>

      <Drawer
        opened={sheetOpen}
        onClose={closeSheet}
        position={isDesktop ? "right" : "bottom"}
        size={isDesktop ? 400 : "80%"}
        radius={isDesktop ? 0 : "lg"}
        title={
          <span className="flex items-center gap-2">
            <FunnelSimpleIcon
              size={20}
              weight="bold"
              className="text-hongbao-red-500"
            />
            {t("filter_by_category")}
          </span>
        }
        scrollAreaComponent={ScrollArea.Autosize}
        classNames={{ title: "font-bold! text-lg!" }}
      >
        <div className="flex flex-col gap-4">
          <TextInput
            value={search}
            onChange={(e) => setSearch(e.currentTarget.value)}
            placeholder={t("search_categories")}
            aria-label={t("search_categories")}
            leftSection={<MagnifyingGlassIcon size={16} />}
            radius="xl"
            data-autofocus
          />
          <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0">
            {!search && (
              <li className="col-span-2">
                <CategoryOption
                  label={t("for_you")}
                  active={!categoryId}
                  onClick={() => pick()}
                />
              </li>
            )}
            {filtered.map((c) => (
              <li key={c.id}>
                <CategoryOption
                  label={c.name}
                  active={categoryId === c.id}
                  onClick={() => pick(c.id)}
                />
              </li>
            ))}
          </ul>
          {filtered.length === 0 && (
            <p className="m-0 py-6 text-center text-sm text-gray-500">
              {t("no_categories_found")}
            </p>
          )}
        </div>
      </Drawer>
    </div>
  );
};

const CategoryOption: React.FC<{
  label: string;
  active: boolean;
  onClick: () => void;
}> = ({ label, active, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={cn(
      "flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-3 text-left text-sm font-semibold transition-colors",
      active
        ? "border-hongbao-red-500 bg-hongbao-red-50 text-hongbao-red-700 dark:text-night-red"
        : "border-gray-200 text-[#2a1416] hover:bg-hongbao-red-50 dark:border-white/10 dark:text-gray-200 dark:hover:bg-white/5",
    )}
  >
    <span className="line-clamp-2">{label}</span>
    {active && <CheckIcon size={16} weight="bold" className="shrink-0" />}
  </button>
);

export default CategoryBar;

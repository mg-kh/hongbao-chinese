"use client";

import { Chip } from "@mantine/core";
import { SealPercentIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";
import type { ShopTypeFilter } from "@/app/[locale]/shop/components/ShopPage/useContainer";

const TYPE_CHIPS: {
  value: ShopTypeFilter;
  /** Translation key under `Shop.Types`. */
  labelKey: "all_products" | "courses" | "mock_tests" | "flashcards";
}[] = [
  { value: "all", labelKey: "all_products" },
  { value: "course", labelKey: "courses" },
  { value: "mock-test", labelKey: "mock_tests" },
  { value: "flashcard", labelKey: "flashcards" },
];

interface Props {
  type: ShopTypeFilter;
  setType: (t: ShopTypeFilter) => void;
  onSale: boolean;
  toggleOnSale: () => void;
  saleCount: number;
  /** Catalogue size per type; hidden while a level narrows the list. */
  typeCounts?: Record<ShopTypeFilter, number>;
}

/**
 * One-tap filters in a horizontally scrolling row: the deals toggle and the
 * product types, so the most-used filters don't need the drawer.
 */
const QuickFilters: React.FC<Props> = ({
  type,
  setType,
  onSale,
  toggleOnSale,
  saleCount,
  typeCounts,
}) => {
  const tTypes = useTranslations("Shop.Types");
  const tFilters = useTranslations("Shop.Filters");
  const chipClass = { label: "font-semibold! px-3!" };

  return (
    <div className="-mx-3! flex! gap-2! overflow-x-auto! px-3! pb-0.5! [scrollbar-width:none]! [&::-webkit-scrollbar]:hidden!">
      {(saleCount > 0 || onSale) && (
        <Chip
          checked={onSale}
          onChange={toggleOnSale}
          color="hongbao-gold"
          variant="filled"
          radius="xl"
          size="sm"
          icon={<SealPercentIcon size={14} weight="fill" />}
          classNames={chipClass}
          className="shrink-0!"
        >
          {tFilters("on_sale")} · {saleCount}
        </Chip>
      )}

      <Chip.Group value={type} onChange={(v) => setType(v as ShopTypeFilter)}>
        {TYPE_CHIPS.map((opt) => (
          <Chip
            key={opt.value}
            value={opt.value}
            color="hongbao-red"
            variant="filled"
            radius="xl"
            size="sm"
            classNames={chipClass}
            className="shrink-0!"
          >
            {tTypes(opt.labelKey)}
            {typeCounts?.[opt.value] ? ` · ${typeCounts[opt.value]}` : ""}
          </Chip>
        ))}
      </Chip.Group>
    </div>
  );
};

export default QuickFilters;

"use client";

import { Tabs } from "@mantine/core";
import { ClockCountdownIcon, LightningIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";
import SaleBlock from "@/app/[locale]/shop/components/ShopPage/components/FlashSaleSection/components/SaleBlock/SaleBlock";
import useContainer, {
  type TSaleTab,
} from "@/app/[locale]/shop/components/ShopPage/components/FlashSaleSection/useContainer";

/**
 * Each tab has its own look so live and upcoming sales never read as the
 * same thing: hot red-gold while a sale runs, calm blue while it's pending.
 */
const TAB_THEME: Record<
  TSaleTab,
  {
    panel: string;
    iconTile: string;
    icon: React.ElementType;
    color: string;
    idleText: string;
  }
> = {
  live: {
    panel:
      "from-hongbao-red-50 to-hongbao-gold-50 dark:from-night-red/15 dark:to-night-red/5",
    iconTile: "bg-hongbao-red-500",
    icon: LightningIcon,
    color: "hongbao-red",
    idleText: "text-hongbao-red-600! dark:text-night-red!",
  },
  upcoming: {
    panel: "from-blue-50 to-blue-100",
    iconTile: "bg-blue-600",
    icon: ClockCountdownIcon,
    color: "blue",
    idleText: "text-blue-700! dark:text-night-blue!",
  },
};

interface Props {
  /** Turns on the "On sale" filter and scrolls to the results. */
  onShopDeals?: () => void;
}

/**
 * Live and upcoming flash sales in one panel, switched with tabs. Renders
 * nothing without any sale; a tab with no sales is left out.
 */
const FlashSaleSection: React.FC<Props> = ({ onShopDeals }) => {
  const t = useTranslations("Shop.FlashSale");
  const { tabs, activeTab, setActiveTab, handleCountdownEnd } = useContainer();
  if (tabs.length === 0) return null;
  const theme = TAB_THEME[activeTab];
  const Icon = theme.icon;

  return (
    <Tabs
      value={activeTab}
      onChange={(v) => v && setActiveTab(v as TSaleTab)}
      variant="pills"
      radius="xl"
      // Hidden panels stay mounted so an upcoming sale's countdown still
      // refreshes prices the moment it starts.
      keepMounted
      // `isolate` keeps the background layer below behind this panel only.
      className="relative isolate p-3 sm:p-4"
    >
      {/* Tinted box behind the header and the top ~60% of the cards, rounded
          on every corner; below it the cards sit on the page. */}
      <div
        aria-hidden
        className={`absolute inset-x-0 top-0 -z-10 h-[60%] rounded-2xl bg-gradient-to-r transition-colors duration-300 ${theme.panel}`}
      />
      <div className="mb-3 flex items-center gap-2">
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white transition-colors duration-300 ${theme.iconTile}`}
        >
          <Icon size={18} weight="fill" />
        </span>
        <Tabs.List
          aria-label={t("title")}
          className="flex-nowrap! gap-1! rounded-full! bg-surface/80! p-1! ring-1! ring-gray-200!"
        >
          {tabs.map((tab) => (
            <Tabs.Tab
              key={tab.value}
              value={tab.value}
              color={TAB_THEME[tab.value].color}
              className={`px-3.5! py-1.5! text-[13px]! font-extrabold! uppercase! tracking-wide! data-[active]:text-white! ${
                tab.value === activeTab ? "" : TAB_THEME[tab.value].idleText
              }`}
              rightSection={
                tab.sales.length > 1 ? (
                  <span className="rounded-full bg-current/15 px-1.5 text-[10px] font-bold">
                    {tab.sales.length}
                  </span>
                ) : undefined
              }
            >
              {tab.value === "live" ? t("title") : t("upcoming")}
            </Tabs.Tab>
          ))}
        </Tabs.List>
      </div>

      {tabs.map((tab) => (
        <Tabs.Panel key={tab.value} value={tab.value}>
          <div className="flex flex-col gap-5 divide-y divide-gray-200/70 [&>*:not(:first-child)]:pt-5">
            {tab.sales.map((sale) => (
              <SaleBlock
                key={sale.id}
                sale={sale}
                onCountdownEnd={handleCountdownEnd}
                onShopDeals={onShopDeals}
              />
            ))}
          </div>
        </Tabs.Panel>
      ))}
    </Tabs>
  );
};

export default FlashSaleSection;

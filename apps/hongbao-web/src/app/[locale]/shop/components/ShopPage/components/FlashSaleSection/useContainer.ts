import { useQueryClient } from "@tanstack/react-query";
import { PromotionStatus } from "@repo/shared";
import { useCallback, useMemo, useState } from "react";
import useFlashSales, {
  type TFlashSale,
} from "@/app/[locale]/shop/hooks/useFlashSales";

export type TSaleTab = "live" | "upcoming";

const useContainer = () => {
  const { sales, refetch } = useFlashSales();
  const queryClient = useQueryClient();

  // A sale just started or ended: reload it and the catalogue so prices and
  // the cart switch over without a page refresh.
  const handleCountdownEnd = useCallback(() => {
    void refetch();
    void queryClient.invalidateQueries({ queryKey: ["shop/all-products"] });
  }, [refetch, queryClient]);

  // Tabs that have sales, live first.
  const tabs = useMemo(() => {
    const live = sales.filter((s) => s.status === PromotionStatus.LIVE);
    const upcoming = sales.filter((s) => s.status !== PromotionStatus.LIVE);
    const all: { value: TSaleTab; sales: TFlashSale[] }[] = [
      { value: "live", sales: live },
      { value: "upcoming", sales: upcoming },
    ];
    return all.filter((tab) => tab.sales.length > 0);
  }, [sales]);

  const [selectedTab, setActiveTab] = useState<TSaleTab>("live");
  // Fall back to the first tab when the chosen one empties, e.g. the last
  // live sale ended while it was open.
  const activeTab = tabs.some((tab) => tab.value === selectedTab)
    ? selectedTab
    : (tabs[0]?.value ?? "live");

  return { tabs, activeTab, setActiveTab, handleCountdownEnd };
};

export default useContainer;

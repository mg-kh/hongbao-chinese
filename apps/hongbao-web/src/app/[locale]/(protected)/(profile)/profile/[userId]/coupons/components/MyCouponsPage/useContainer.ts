import useApiQuery from "@/hooks/fetching/useApiQuery";
import { useMemo } from "react";
import { TMyCoupon } from "@/app/[locale]/(protected)/(profile)/profile/[userId]/types/my-coupons.type";

/** Still usable now or later; everything else is history. */
const USABLE = new Set<TMyCoupon["status"]>(["AVAILABLE", "UPCOMING"]);

const useContainer = () => {
  const { data, isLoading } = useApiQuery<{ data: TMyCoupon[] }, TMyCoupon[]>(
    {
      url: "coupon/my-coupons",
      key: "my-coupons",
      select: (res) => res?.data,
    },
  );

  const { usable, past } = useMemo(() => {
    const list = data ?? [];
    return {
      usable: list.filter((c) => USABLE.has(c.status)),
      past: list.filter((c) => !USABLE.has(c.status)),
    };
  }, [data]);

  return { isLoading, usable, past, isEmpty: !data?.length };
};

export default useContainer;

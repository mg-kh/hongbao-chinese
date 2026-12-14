import useApiQuery from "@/hooks/fetching/useApiQuery";
import { useMemo } from "react";
import { TMyPromoCode } from "@/app/[locale]/(protected)/(profile)/profile/[userId]/types/my-promo-codes.type";

/** Still usable now or later; everything else is history. */
const USABLE = new Set<TMyPromoCode["status"]>(["AVAILABLE", "UPCOMING"]);

const useContainer = () => {
  const { data, isLoading } = useApiQuery<
    { data: TMyPromoCode[] },
    TMyPromoCode[]
  >({
    url: "promo-code/my-promo-codes",
    key: "my-promo-codes",
    select: (res) => res?.data,
  });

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

import useApiQuery from "@/hooks/fetching/useApiQuery";
import { useEditDrawer } from "@/providers/EditDrawerProvider";
import { TPromoCodeRes } from "@/app/[locale]/(dashboard)/dashboard/promotion/generate-promo-codes/types/promo-code.type";

const useContainer = () => {
  const { open, opened } = useEditDrawer();

  const { data: promoCodes, isLoading } = useApiQuery<
    { data: TPromoCodeRes[] },
    TPromoCodeRes[]
  >({
    url: `dashboard/promo-code`,
    key: "promoCode",
    select: (data) => data?.data,
  });
  return { open, opened, promoCodes, isLoading };
};

export default useContainer;

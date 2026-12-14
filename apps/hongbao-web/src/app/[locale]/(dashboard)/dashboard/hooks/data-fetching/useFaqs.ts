import useApiQuery from "@/hooks/fetching/useApiQuery";
import { TFaqRes } from "@/app/[locale]/(dashboard)/dashboard/general/types/general.type";

const useFaqs = () => {
  const { data, isLoading, isFetching } = useApiQuery<
    { data: TFaqRes[] },
    TFaqRes[]
  >({
    url: "dashboard/general/faq",
    key: "faq",
    select: (res) => res?.data,
  });

  return { data: data || [], isLoading, isFetching };
};

export default useFaqs;

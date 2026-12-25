import useApiQuery from "@/hooks/fetching/useApiQuery";
import { TFestiveGreetingRes } from "@/app/[locale]/(dashboard)/dashboard/general/types/general.type";

const useFestiveGreetings = () => {
  const { data, isLoading, isFetching } = useApiQuery<
    { data: TFestiveGreetingRes[] },
    TFestiveGreetingRes[]
  >({
    url: "dashboard/general/festive-greeting",
    key: "festive_greeting",
    select: (res) => res?.data,
  });

  return { data: data || [], isLoading, isFetching };
};

export default useFestiveGreetings;

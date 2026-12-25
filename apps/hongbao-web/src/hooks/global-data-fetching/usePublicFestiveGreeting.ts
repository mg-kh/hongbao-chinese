import useApiQuery from "@/hooks/fetching/useApiQuery";

/** Greeting running today (Dashboard > General > Festive Greetings). */
export type TPublicFestiveGreeting = {
  id: string;
  colorFrom: string;
  colorTo: string;
  greeting: string;
  pinyin: string | null;
  message: string | null;
  imageUrl: string | null;
  startDate: string;
  endDate: string;
};

const usePublicFestiveGreeting = () => {
  const { data, isLoading } = useApiQuery<
    { data: TPublicFestiveGreeting | null },
    TPublicFestiveGreeting | null
  >({
    url: "festive-greeting",
    isPublic: true,
    key: "public_festive_greeting",
    select: (res) => res?.data ?? null,
    staleTime: 5 * 60 * 1000,
  });

  return { greeting: data ?? null, isLoading };
};

export default usePublicFestiveGreeting;

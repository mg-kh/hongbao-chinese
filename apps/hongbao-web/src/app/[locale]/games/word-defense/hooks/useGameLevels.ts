import useApiQuery from "@/hooks/fetching/useApiQuery";

export type TGameLevel = {
  id: string;
  name: string;
  wordCount: number;
};

/** HSK levels (categories) that have words to play (`game-levels`). Public. */
const useGameLevels = () => {
  const { data, isLoading } = useApiQuery<{ data: TGameLevel[] }, TGameLevel[]>(
    {
      url: "game-levels",
      isPublic: true,
      key: "game-levels",
      select: (res) => res?.data,
      staleTime: 10 * 60_000,
    },
  );
  return { levels: data ?? [], isLoading };
};

export default useGameLevels;

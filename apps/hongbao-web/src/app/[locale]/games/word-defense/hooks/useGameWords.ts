import useApiQuery from "@/hooks/fetching/useApiQuery";

/** Just what the game needs - no examples, phrases or review state. */
export type TGameWord = {
  id: string;
  cnWord: string;
  pinyin: string;
  meaningEn: string;
  meaningMm: string;
};

/** A random sample of a level's words (`game-words`). Public. */
const useGameWords = (categoryId: string | null) => {
  const { data, isLoading } = useApiQuery<{ data: TGameWord[] }, TGameWord[]>({
    url: "game-words",
    isPublic: true,
    key: ["game-words", categoryId],
    params: { categoryId },
    select: (res) => res?.data,
    enabled: !!categoryId,
    staleTime: Infinity,
  });
  return { words: data ?? [], isLoading };
};

export default useGameWords;

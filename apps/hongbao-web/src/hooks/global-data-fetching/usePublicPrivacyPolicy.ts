import useApiQuery from "@/hooks/fetching/useApiQuery";

/** Written in Dashboard > General > Privacy Policy; null when not set. */
export type TPublicPrivacyPolicy = {
  /** Editor HTML */
  content: string;
  updatedAt: string;
};

const usePublicPrivacyPolicy = (locale: string) => {
  const { data, isLoading } = useApiQuery<
    { data: TPublicPrivacyPolicy | null },
    TPublicPrivacyPolicy | null
  >({
    url: `privacy-policy/${locale}`,
    isPublic: true,
    key: ["public_privacy_policy", locale],
    select: (res) => res?.data ?? null,
    staleTime: 5 * 60 * 1000,
  });

  return { policy: data ?? null, isLoading };
};

export default usePublicPrivacyPolicy;

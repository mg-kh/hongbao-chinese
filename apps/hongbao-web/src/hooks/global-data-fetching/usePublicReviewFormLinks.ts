import useApiQuery from "@/hooks/fetching/useApiQuery";

/** Active review form link (Dashboard > General > Review Form Links). */
export type TPublicReviewFormLink = {
  id: string;
  title: string;
  url: string;
  description: string | null;
};

const usePublicReviewFormLinks = () => {
  const { data, isLoading } = useApiQuery<
    { data: TPublicReviewFormLink[] },
    TPublicReviewFormLink[]
  >({
    url: "review-form-links",
    isPublic: true,
    key: "public_review_form_links",
    select: (res) => res?.data,
    staleTime: 5 * 60 * 1000,
  });

  return { reviewFormLinks: data ?? [], isLoading };
};

export default usePublicReviewFormLinks;

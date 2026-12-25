import useApiQuery from "@/hooks/fetching/useApiQuery";
import { TReviewFormLinkRes } from "@/app/[locale]/(dashboard)/dashboard/general/types/general.type";

const useReviewFormLinks = () => {
  const { data, isLoading, isFetching } = useApiQuery<
    { data: TReviewFormLinkRes[] },
    TReviewFormLinkRes[]
  >({
    url: "dashboard/general/review-form-link",
    key: "review_form_link",
    select: (res) => res?.data,
  });

  return { data: data || [], isLoading, isFetching };
};

export default useReviewFormLinks;

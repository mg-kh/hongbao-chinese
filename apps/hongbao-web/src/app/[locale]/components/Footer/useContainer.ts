import useAllCourseList from "@/hooks/global-data-fetching/useAllCourseList";
import usePublicReviewFormLinks from "@/hooks/global-data-fetching/usePublicReviewFormLinks";

const useContainer = () => {
  const { courses } = useAllCourseList();
  const { reviewFormLinks } = usePublicReviewFormLinks();

  return {
    courses,
    reviewFormLinks,
  };
};

export default useContainer;

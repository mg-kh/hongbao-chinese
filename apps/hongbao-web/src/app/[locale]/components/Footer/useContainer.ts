import {
  IconBrandFacebook,
  IconBrandLinkedin,
  IconBrandTiktok,
} from "@tabler/icons-react";
import { useCallback, useMemo } from "react";
import { SOCIAL_LINKS } from "@/constants/site";
import useAllCourseList from "@/hooks/global-data-fetching/useAllCourseList";
import usePublicReviewFormLinks from "@/hooks/global-data-fetching/usePublicReviewFormLinks";

/** Max courses listed in the footer - the rest are one click away in the shop. */
const MAX_FOOTER_COURSES = 5;

const SOCIALS = [
  {
    key: "facebook",
    href: SOCIAL_LINKS.facebook,
    label: "Facebook",
    Icon: IconBrandFacebook,
  },
  {
    key: "tiktok",
    href: SOCIAL_LINKS.tiktok,
    label: "TikTok",
    Icon: IconBrandTiktok,
  },
  {
    key: "linkedin",
    href: SOCIAL_LINKS.linkedin,
    label: "LinkedIn",
    Icon: IconBrandLinkedin,
  },
].filter((s) => s.href);

const useContainer = () => {
  const { courses, isLoading: isCoursesLoading } = useAllCourseList();
  const { reviewFormLinks } = usePublicReviewFormLinks();

  const visibleCourses = useMemo(
    () => courses?.slice(0, MAX_FOOTER_COURSES) ?? [],
    [courses],
  );

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return {
    visibleCourses,
    isCoursesLoading: isCoursesLoading && !courses,
    reviewFormLinks,
    socials: SOCIALS,
    scrollToTop,
  };
};

export default useContainer;

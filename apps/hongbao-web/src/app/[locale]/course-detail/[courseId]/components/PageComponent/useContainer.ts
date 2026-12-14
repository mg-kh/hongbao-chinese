import { TShopProduct } from "@/app/[locale]/shop/types/shop.type";
import {
  promotionFields,
  toMonthlyPrice,
} from "@/app/[locale]/shop/utils/productPricing";
import useCourseDetail from "@/hooks/global-data-fetching/useCourseDetail";
import useCart from "@/hooks/useCart";
import { useRouter } from "@/i18n/navigation";
import { useMounted } from "@mantine/hooks";
import { useCallback, useMemo } from "react";

const useContainer = () => {
  const router = useRouter();
  const { courseDetail, isFetching } = useCourseDetail();
  const { isInCart, addItem, toggleItem } = useCart();
  // Cart state lives in localStorage, so it's only trustworthy after mount.
  const mounted = useMounted();

  /** Same shape `useShopProducts` builds, so the cart treats it identically. */
  const product = useMemo<TShopProduct | null>(() => {
    if (!courseDetail) return null;
    const price = courseDetail.price ?? 0;
    const perTime = courseDetail.perTime ?? 0;
    return {
      id: courseDetail.id,
      type: "course",
      title: courseDetail.title,
      description: courseDetail.description ?? "",
      level: courseDetail.level ?? "",
      // The API price covers `perTime` months; the store sells by the month.
      price: toMonthlyPrice(price, perTime),
      discount: courseDetail.discount ?? 0,
      ...(courseDetail.promotion &&
        promotionFields(
          courseDetail.isFree ? 0 : price,
          perTime,
          courseDetail.promotion,
        )),
      isFree: courseDetail.isFree,
      includedAssets: courseDetail.includedAssets ?? [],
      detailHref: `/course-detail/${courseDetail.id}`,
    };
  }, [courseDetail]);

  const inCart = mounted && !!product && isInCart(product.id);

  /** Lesson + sub-lesson quizzes plus the course-level final assessment. */
  const totalQuizCount = useMemo(() => {
    const lessonQuizzes =
      courseDetail?.lessons?.reduce(
        (sum, lesson) =>
          sum +
          (lesson?.quizzes?.length || 0) +
          (lesson?.subLessons?.reduce(
            (subSum, sl) => subSum + (sl?.quizzes?.length || 0),
            0,
          ) || 0),
        0,
      ) || 0;
    return lessonQuizzes + (courseDetail?.quizzes?.length || 0);
  }, [courseDetail]);

  const handleBuyNow = useCallback(() => {
    if (!product) return;
    if (addItem(product)) router.push("/shop/cart");
  }, [addItem, product, router]);

  const handleToggleCart = useCallback(() => {
    if (product) toggleItem(product);
  }, [product, toggleItem]);

  return {
    courseDetail,
    isFetching,
    inCart,
    totalQuizCount,
    handleBuyNow,
    handleToggleCart,
  };
};

export default useContainer;

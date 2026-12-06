import useApiQuery from "@/hooks/fetching/useApiQuery";
import { keepPreviousData } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import {
  TMyCourse,
  TMyEnrollment,
  TMyEnrollmentRes,
} from "@/app/[locale]/(protected)/(profile)/profile/[userId]/types/my-courses.type";

const PAGE_LIMIT = 10;

/** Product types `purchase/my-enrollments` can be narrowed to. */
export type TEnrollmentTypeFilter = "all" | TMyCourse["type"];

/**
 * The API never writes EXPIRED - an enrollment stays APPROVED and only its
 * `expiredAt` passes - so derive it here. Null `expiredAt` means lifetime.
 */
const resolveStatus = (
  e: TMyEnrollment,
  now: number,
): TMyEnrollment["status"] => {
  if (
    e.status === "APPROVED" &&
    e.expiredAt &&
    new Date(e.expiredAt).getTime() <= now
  ) {
    return "EXPIRED";
  }
  return e.status;
};

const toCourse = (e: TMyEnrollment, now = Date.now()): TMyCourse => {
  const product = e.course ?? e.mockTest;
  const status = resolveStatus(e, now);
  return {
    id: e.id,
    productId: e.courseId ?? e.mockTestId ?? e.flashcardId ?? product?.id ?? "",
    type: e.courseId ? "course" : e.mockTestId ? "mock-test" : "flashcard",
    title: product?.title ?? e.flashcard?.name ?? "",
    thumbnail: product?.imageUrl ?? e.flashcard?.imageUrl ?? null,
    perTime: product?.perTime ?? 1,
    status,
    startedAt: e.startedAt,
    expiredAt: e.expiredAt,
    createdAt: e.createdAt,
    hasAccess: e.hasAccess && status !== "EXPIRED",
  };
};

/**
 * The user's enrolments (courses, mock tests, flashcards) from
 * `purchase/my-enrollments`, one page at a time, narrowed by product type.
 * `stats` are per-status totals for the selected type.
 * Shared by the profile overview (stat tiles, `limit: 1`) and the My
 * purchases page (which can switch `type`).
 */
const useMyCourses = (
  initialType: TEnrollmentTypeFilter = "all",
  /** Callers that only need `stats` can pass 1 - `counts` come back regardless. */
  limit: number = PAGE_LIMIT,
) => {
  const [page, setPage] = useState(1);
  const [type, setTypeState] = useState<TEnrollmentTypeFilter>(initialType);

  /** Switching product type starts over from the first page. */
  const setType = (value: TEnrollmentTypeFilter) => {
    setTypeState(value);
    setPage(1);
  };

  const { data, isLoading, isFetching } = useApiQuery<
    { data: TMyEnrollmentRes },
    TMyEnrollmentRes
  >({
    url: `purchase/my-enrollments`,
    key: "my-enrollments",
    params: {
      page,
      limit,
      type,
    },
    select: (res) => res?.data,
    placeholderData: keepPreviousData,
  });

  const coursesRes = useMemo<TMyCourse[]>(() => {
    const now = Date.now();
    return (data?.items ?? []).map((e) => toCourse(e, now));
  }, [data]);

  const stats = {
    total: data?.counts?.ALL ?? 0,
    active: data?.counts?.APPROVED ?? 0,
    pending: data?.counts?.PENDING ?? 0,
    expired: data?.counts?.EXPIRED ?? 0,
  };

  return {
    coursesRes,
    isLoading,
    isFetching,
    stats,
    page,
    setPage,
    totalPages: data?.totalPage || 1,
    type,
    setType,
  };
};

export default useMyCourses;

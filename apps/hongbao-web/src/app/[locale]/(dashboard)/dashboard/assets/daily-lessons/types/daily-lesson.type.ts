import { TQuestion } from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/types/question.type";

/** A daily lesson is a standalone question (no quiz) with an on/off switch. */
export type TDailyLesson = Pick<
  TQuestion,
  "id" | "type" | "title" | "data" | "createdAt" | "updatedAt"
> & {
  isActive: boolean;
};

export type TDailyLessonListRes = {
  items: TDailyLesson[];
  page: number;
  limit: number;
  total: number;
  totalPage: number;
};

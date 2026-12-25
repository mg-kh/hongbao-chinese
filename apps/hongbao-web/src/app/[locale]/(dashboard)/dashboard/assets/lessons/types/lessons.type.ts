export type TLessonRes = {
  id: string;
  userId: string;
  courseId: string;
  title: string;
  description: string;
  createdAt: string;
  course: {
    title: string;
  };
  quizzes: {
    id: string;
    title: string;
    description: string;
  }[];
  quizzesCount: number;
};

export type TLessonListRes = {
  items: TLessonRes[];
  page: number;
  limit: number;
  total: number;
  totalPage: number;
};

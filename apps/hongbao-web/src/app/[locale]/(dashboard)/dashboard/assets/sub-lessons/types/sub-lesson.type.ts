export type TSubLessonRes = {
  id: string;
  userId: string;
  lessonId: string;
  title: string;
  description: string;
  video_url: string;
  createdAt: string;
  lesson: { title?: string; courseId?: string };
  quizzes: {
    id: string;
    title: string;
    description: string;
  }[];
  quizzesCount: number;
};

export type TSubLessonListRes = {
  items: TSubLessonRes[];
  page: number;
  limit: number;
  total: number;
  totalPage: number;
};

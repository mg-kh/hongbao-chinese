export type TCourseResource = {
  id: string;
  title: string;
  fileUrl: string;
  fileName: string | null;
};

export type TCourseRes = {
  id: string;
  title: string;
  description: string;
  descriptionDetail: string | null;
  announcement: string | null;
  showAnnouncement: boolean;
  imageUrl: string | null;
  includedAssets: string[];
  level: string;
  categoryId: string;
  isFree: boolean;
  published: boolean;
  createdAt: string;
  quizzes: {
    id: string;
    title: string;
    description: string;
  }[];
  quizzesCount: number;
  resources?: TCourseResource[];
  category: {
    id: string;
    name: string;
  };
};

export type TFeedbackRes = {
  id: string;
  name: string;
  position: string | null;
  content: string;
  rating: number;
  createdAt: string;
  updatedAt: string;
};

export type TFeedbackPage = {
  items: TFeedbackRes[];
  page: number;
  limit: number;
  total: number;
  totalPage: number;
};

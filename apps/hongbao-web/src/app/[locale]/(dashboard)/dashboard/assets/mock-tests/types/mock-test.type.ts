export type TMockTestRes = {
  id: string;
  title: string;
  description?: string | null;
  imageUrl?: string | null;
  published?: boolean;
  categoryId: string;
  category?: {
    id: string;
    name: string;
  };
  createdAt?: string;
};

import { TCardRes } from "@/app/[locale]/(dashboard)/dashboard/assets/card/types/card.type";

export type TFlashcardRes = {
  id: string;
  name: string;
  description?: string | null;
  imageUrl?: string | null;
  price: number;
  published: boolean;
  categoryId: string;
  category?: {
    id: string;
    name: string;
  };
  _count?: {
    cards: number;
  };
  cards?: TCardRes[];
  createdAt: string;
  updatedAt: string;
};

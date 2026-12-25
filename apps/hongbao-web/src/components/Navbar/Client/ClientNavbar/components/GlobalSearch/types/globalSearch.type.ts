/** One hit as returned by the public `search` API. */
export type TSearchHit = {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
  categoryName: string | null;
};

/** Public `search?q=` response, one capped list per content type. */
export type TGlobalSearchRes = {
  courses: TSearchHit[];
  mockTests: TSearchHit[];
  flashcards: TSearchHit[];
  blogs: (TSearchHit & { slug: string })[];
};

export type TSearchItemType = "course" | "mock-test" | "flashcard" | "blog";

/** A selectable row in the spotlight list (result or quick link). */
export type TSearchItem = {
  key: string;
  type: TSearchItemType | "link";
  title: string;
  subtitle?: string | null;
  imageUrl?: string | null;
  badge?: string | null;
  href: string;
};

export type TSearchGroup = {
  key: string;
  labelKey:
    | "courses"
    | "mock_tests"
    | "flashcards"
    | "blogs"
    | "quick_links";
  items: TSearchItem[];
};

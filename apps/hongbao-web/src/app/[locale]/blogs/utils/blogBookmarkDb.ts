import { TBookmarkedBlog } from "@/types/blog.type";
import { IDBPDatabase, openDB } from "idb";

/**
 * Guest bookmarks, kept in IndexedDB. Each entry stores the post's list
 * summary so the "Saved" view renders without the network. After sign-in the
 * entries are merged into the account (`blog-bookmarks/sync`) and cleared.
 */
const DB_NAME = "blog-bookmarks-db";
const STORE = "bookmarks";

let dbPromise: Promise<IDBPDatabase> | null = null;

const getDb = () => {
  if (typeof window === "undefined") {
    return Promise.reject(
      new Error("IndexedDB is only available in the browser"),
    );
  }
  dbPromise ??= openDB(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "id" });
      }
    },
  });
  return dbPromise;
};

/** Newest bookmark first, like the API's list. */
export const getLocalBookmarks = async (): Promise<TBookmarkedBlog[]> => {
  const all: TBookmarkedBlog[] = await (await getDb()).getAll(STORE);
  return all.sort((a, b) => b.bookmarkedAt.localeCompare(a.bookmarkedAt));
};

export const putLocalBookmark = async (blog: TBookmarkedBlog) =>
  (await getDb()).put(STORE, blog);

export const deleteLocalBookmark = async (id: string) =>
  (await getDb()).delete(STORE, id);

export const clearLocalBookmarks = async () => (await getDb()).clear(STORE);

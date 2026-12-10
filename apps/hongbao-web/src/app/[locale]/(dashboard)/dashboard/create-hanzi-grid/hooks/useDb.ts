import { IDBPDatabase, openDB } from "idb";
import { FormField } from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/schemas/CreateHanziGridSchema";

const DB_NAME = "hanzi-grid-db";
const STORE = "hanzi-grid-data";
export const key = "hanzi-data";

// One shared connection for the whole page instead of one per hook caller.
let dbPromise: Promise<IDBPDatabase> | null = null;

const getDb = () => {
  if (typeof window === "undefined") {
    return Promise.reject(
      new Error("IndexedDB is only available in the browser"),
    );
  }
  dbPromise ??= openDB(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
    },
  });
  return dbPromise;
};

export const getData = async (): Promise<FormField | undefined> =>
  (await getDb()).get(STORE, key);

export const setData = async (val: FormField) =>
  (await getDb()).put(STORE, val, key);

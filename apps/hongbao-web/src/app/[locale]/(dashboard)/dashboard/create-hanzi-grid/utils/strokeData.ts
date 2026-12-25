import HanziWriter from "hanzi-writer";

export {
  hanChars,
  type StrokeMap,
} from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/utils/hanChars";

const cache = new Map<string, Promise<string[] | null>>();
let queue: Promise<unknown> = Promise.resolve();

/**
 * hanzi-writer's loader is a singleton that only resolves the most recently
 * requested character, so concurrent calls race and silently drop data.
 * Requests are serialised through a queue and cached for the session.
 */
export const loadStrokes = (char: string): Promise<string[] | null> => {
  let pending = cache.get(char);
  if (!pending) {
    pending = queue.then(async () => {
      try {
        const data = await HanziWriter.loadCharacterData(char);
        return data ? data.strokes : null;
      } catch {
        cache.delete(char); // allow a retry later (e.g. went offline)
        return null;
      }
    });
    queue = pending;
    cache.set(char, pending);
  }
  return pending;
};

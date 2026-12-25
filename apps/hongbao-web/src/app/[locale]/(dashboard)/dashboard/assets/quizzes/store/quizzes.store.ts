import { TAtomValue } from "@/types/general.type";
import { atom } from "jotai";

/** Section pending delete on the quiz questions page (separate from the
 * question delete dialog on the same page). */
export const SectionDeleteDialogAtom = atom<TAtomValue>(undefined);

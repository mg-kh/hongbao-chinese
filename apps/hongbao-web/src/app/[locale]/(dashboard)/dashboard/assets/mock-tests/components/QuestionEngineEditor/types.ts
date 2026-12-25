import { QuestionType } from "@repo/shared";

/** Where the question engine loads from / saves to, and which types it
 * offers. Mock-test questions are the default when no config is given. */
export type TQuestionEditorConfig = {
  /** Question types to offer, in carousel order (default: all). */
  types?: QuestionType[];
  /** GET url of the question being edited. */
  detailUrl: (questionId: string) => string;
  /** POST url when creating, PATCH url when editing. */
  saveUrl: (questionId?: string) => string;
  /** Extra fields sent with every save. */
  payload?: Record<string, unknown>;
  /** Where Cancel and a successful save go. */
  backHref: string;
};

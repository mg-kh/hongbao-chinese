import { QuestionType } from "@repo/shared";
import { decodeEscapedHtml } from "@/utils/decodeEscapedHtml";
import { normalizeRearrange } from "@/utils/normalizeRearrange";
import { normalizeMultipleChoice } from "@/utils/normalizeMultipleChoice";

/** How many matching rows to show in a preview. */
const MATCHING_PREVIEW_ROWS = 3;
const IMAGE_PLACEHOLDER = "(image)";

const ENTITY_MAP: Record<string, string> = {
  "&nbsp;": " ",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
  "&amp;": "&",
};

/** Rich-text HTML → one line of plain text. Images become "(image)" and
 * pinyin (ruby <rt>) is dropped so only the characters remain. Regex-based so
 * it also works during server rendering (no DOMParser). */
export const htmlToPlainText = (html?: string | null) => {
  if (!html) return "";
  return decodeEscapedHtml(html)
    .replace(/<rt[^>]*>[\s\S]*?<\/rt>/gi, "")
    .replace(/<rp[^>]*>[\s\S]*?<\/rp>/gi, "")
    .replace(/<img[^>]*>/gi, ` ${IMAGE_PLACEHOLDER} `)
    .replace(/<\/(p|div|li|br|blockquote)>|<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(
      /&nbsp;|&lt;|&gt;|&quot;|&#39;|&apos;|&amp;/g,
      (e) => ENTITY_MAP[e],
    )
    .replace(/\s+/g, " ")
    .trim();
};

type TPreviewQuestion = {
  type?: QuestionType | string | null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data?: any;
};

/** A short plain-text line that tells questions apart in a list. */
export const getQuestionPreview = (question?: TPreviewQuestion | null) => {
  const data = question?.data ?? {};
  switch (question?.type) {
    case QuestionType.REARRANGE:
      return normalizeRearrange(data.questions)
        .questions.map((w) => w.label?.trim())
        .filter(Boolean)
        .join(" · ");
    case QuestionType.MATCHING: {
      const rows: { label?: string }[] = data.questions ?? [];
      const labels = rows.map((r) => htmlToPlainText(r.label)).filter(Boolean);
      const shown = labels.slice(0, MATCHING_PREVIEW_ROWS).join(" / ");
      const rest = labels.length > MATCHING_PREVIEW_ROWS ? " …" : "";
      const prompt = htmlToPlainText(data.question);
      // A prompt made only of pictures says nothing on its own; lead with it
      // only when it has real text.
      const lead = prompt && prompt !== IMAGE_PLACEHOLDER ? `${prompt} — ` : "";
      return `${lead}${shown}${rest}`.trim();
    }
    case QuestionType.MULTIPLE_CHOICES: {
      // One line per item: the questions' text, joined, led by the optional
      // shared prompt when it has real text.
      const items: { question?: string }[] = normalizeMultipleChoice(data);
      const shown = items
        .map((item) => htmlToPlainText(item.question))
        .filter(Boolean)
        .join(" / ");
      const prompt = htmlToPlainText(data.question);
      const lead = prompt && prompt !== IMAGE_PLACEHOLDER ? `${prompt} — ` : "";
      return `${lead}${shown}`.trim();
    }
    default:
      return htmlToPlainText(data.question);
  }
};

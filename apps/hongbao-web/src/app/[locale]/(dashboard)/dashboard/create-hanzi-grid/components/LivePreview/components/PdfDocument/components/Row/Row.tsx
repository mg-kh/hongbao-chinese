import { Line, Svg, Text, View } from "@react-pdf/renderer";
import React from "react";
import CellGrid, {
  Cell,
} from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/components/LivePreview/components/PdfDocument/components/Row/components/CellGrid/CellGrid";
import style, {
  GRID,
  PINYIN,
} from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/components/LivePreview/components/PdfDocument/pdf.style";

export const COLUMN_COUNT = 15;
const COLUMNS = Array.from({ length: COLUMN_COUNT }, (_, i) => i);
const ACTIVE = "#dd3631";
const FAINT = "#d4d4d4";

const PINYIN_INNER = GRID.pinyinHeight - GRID.border;

const guideProps = {
  stroke: GRID.guideColor,
  strokeWidth: GRID.guideWidth,
  strokeDasharray: GRID.guideDash,
};

/** Inner-box y (pt) of the four-line guides, measured from line 1. */
const PINYIN_LINE_2 = (PINYIN.ascender - PINYIN.xHeight) * PINYIN.fontSize;
const PINYIN_BASELINE = PINYIN.ascender * PINYIN.fontSize;

/** Lines 1 and 4 are the cell's top/bottom borders; draw lines 2 and 3. */
const PinyinGuides = ({ width }: { width: number }) => (
  <Svg
    viewBox={`0 0 ${width} ${PINYIN_INNER}`}
    style={[style.guides, { width, height: PINYIN_INNER }]}
  >
    {[PINYIN_LINE_2, PINYIN_BASELINE].map((y) => (
      <Line key={y} x1={0} y1={y} x2={width} y2={y} {...guideProps} />
    ))}
  </Svg>
);

/** MiSans advance widths (em/1000) for pinyin glyphs; others use DEFAULT. */
const ADVANCE: Record<string, number> = {
  a: 537,
  b: 593,
  c: 525,
  d: 594,
  e: 552,
  f: 340,
  g: 591,
  h: 580,
  i: 245,
  j: 246,
  k: 503,
  l: 251,
  m: 882,
  n: 580,
  o: 570,
  p: 593,
  q: 594,
  r: 375,
  s: 470,
  t: 355,
  u: 580,
  v: 505,
  w: 791,
  x: 489,
  y: 513,
  z: 474,
  ü: 580,
  ī: 234,
  í: 227,
  ǐ: 232,
  ì: 227,
  " ": 290,
  "'": 190,
};
const DEFAULT_ADVANCE = 700;
const PINYIN_PADDING = 4;

/** Text width in pt; tone marks don't change a vowel's width. */
const measurePinyin = (text: string, fontSize: number) =>
  ([...text.normalize("NFC")].reduce((sum, ch) => {
    const lower = ch.toLowerCase();
    const base = lower.normalize("NFD")[0];
    const w =
      ADVANCE[lower] ??
      (ch !== lower ? DEFAULT_ADVANCE : (ADVANCE[base] ?? DEFAULT_ADVANCE));
    return sum + w;
  }, 0) *
    fontSize) /
  1000;

/**
 * Pinyin boxes span whole grid columns so their edges line up with the
 * character grid above. Long pinyin (e.g. "chuáng", "zhōngguó") gets a box
 * spanning 2+ columns; anything wider than the full row shrinks to fit.
 */
const pinyinLayout = (pinyin: string) => {
  const textWidth = measurePinyin(pinyin, PINYIN.fontSize);
  const span = Math.min(
    COLUMN_COUNT,
    Math.max(1, Math.ceil((textWidth + PINYIN_PADDING) / GRID.cell)),
  );
  const available = span * GRID.cell - PINYIN_PADDING;
  const fontSize =
    textWidth > available
      ? (PINYIN.fontSize * available) / textWidth
      : PINYIN.fontSize;
  const count = Math.floor(COLUMN_COUNT / span);
  // Leftover columns become one blank box so the row still spans 15 columns.
  const remainder = COLUMN_COUNT - count * span;
  return { span, count, remainder, fontSize };
};

/**
 * Stroke-order steps: cell i shows strokes 0..i, the newest in red. Strokes
 * sharing a colour are merged into one path (outlines share winding, so the
 * union fills the same), keeping the node count O(n) instead of O(n²).
 */
const strokeOrderCells = (strokes: string[]): Cell[] =>
  strokes.map((d, i) => ({
    paths: [
      ...(i > 0 ? [{ d: strokes.slice(0, i).join(" "), fill: "black" }] : []),
      { d, fill: ACTIVE },
    ],
  }));

interface RowProps {
  char: string;
  word: string;
  pinyin: string;
  /** Part of speech label, e.g. "n", "v", "adj" */
  pos?: string;
  /** undefined when stroke data could not be loaded */
  strokes?: string[];
  /** Drop the pinyin practice row. */
  hidePinyin?: boolean;
  /** Start this block on a new sheet (see paginate.ts). */
  breakBefore?: boolean;
}

const Row: React.FC<RowProps> = ({
  char,
  word,
  pinyin,
  pos,
  strokes,
  hidePinyin = false,
  breakBefore = false,
}) => {
  const hasStrokes = !!strokes?.length;
  const isWord = word !== char;
  const pinyinBoxes = pinyinLayout(pinyin);

  // One cell per stroke-order step; the last line stops at the final stroke.
  const fallback: Cell = { char };
  const strokeCells: Cell[] = hasStrokes
    ? strokeOrderCells(strokes!)
    : COLUMNS.map(() => fallback);
  const traceCell: Cell = hasStrokes
    ? { paths: [{ d: strokes!.join(" "), fill: FAINT }] }
    : fallback;

  return (
    // Blocks are pre-paginated (breakBefore); wrap={false} is a fallback so a
    // block is still never split across two sheets.
    <View style={style.row_wrapper} wrap={false} break={breakBefore}>
      <View style={style.meaning_contianer}>
        <Text style={style.meaning_text}>
          <Text style={style.chines_font}>{char}</Text>
          {isWord && (
            <Text style={[style.chines_font, style.muted_text]}> ({word})</Text>
          )}{" "}
          | <Text style={style.chines_font}>{pinyin || "-"}</Text>
          {pos && (
            <Text style={style.pos_text}> ({pos.replace(/\.$/, "")})</Text>
          )}
        </Text>
        <Text style={style.meaning_text}>
          {hasStrokes ? `${strokes!.length} strokes` : ""}
        </Text>
      </View>

      {/* Stroke order */}
      <View style={style.row_container}>
        <CellGrid cells={strokeCells} columns={COLUMN_COUNT} />
      </View>

      {/* Pinyin practice */}
      {!hidePinyin && (
        <View style={style.cell_line_spaced}>
          {Array.from({ length: pinyinBoxes.count }, (_, i) => {
            const width = pinyinBoxes.span * GRID.cell;
            return (
              <View key={i} style={[style.phinyin_row_cell, { width }]}>
                <PinyinGuides width={width - GRID.border} />
                <Text
                  style={[
                    style.pinyin_text,
                    {
                      // Full box width so the word is never squeezed and wrapped.
                      width: width - GRID.border,
                      fontSize: pinyinBoxes.fontSize,
                      // Baseline sits exactly on line 3.
                      top:
                        PINYIN_BASELINE -
                        PINYIN.lineAscent * pinyinBoxes.fontSize,
                      color: FAINT,
                    },
                  ]}
                >
                  {pinyin}
                </Text>
              </View>
            );
          })}
          {pinyinBoxes.remainder > 0 && (
            <View
              style={[
                style.phinyin_row_cell,
                { width: pinyinBoxes.remainder * GRID.cell },
              ]}
            >
              <PinyinGuides
                width={pinyinBoxes.remainder * GRID.cell - GRID.border}
              />
            </View>
          )}
        </View>
      )}

      {/* Free tracing practice */}
      <View style={style.grid_spaced}>
        <CellGrid cells={COLUMNS.map(() => traceCell)} columns={COLUMN_COUNT} />
      </View>
    </View>
  );
};

export default Row;

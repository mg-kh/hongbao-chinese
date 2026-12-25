import { StyleSheet } from "@react-pdf/renderer";

/**
 * Grid geometry (pt). A4 is 595.28pt wide; minus 2×20pt page padding leaves
 * 555.28pt, so 15 cells of 36.5pt + one 0.75pt outer border fit exactly.
 */
/**
 * Pinyin follows English four-line (四线三格) rules, with lines placed on the
 * real MiSans letter heights (em): line 1 = ascender/capital top (h, l, b, d,
 * A…Z), line 2 = x-height (c, u, a, n), line 3 = baseline, line 4 = descender
 * bottom (g, j, p, q, y). Lines 1 and 4 are the box's top/bottom borders.
 */
export const PINYIN = {
  fontSize: 18,
  ascender: 0.74,
  xHeight: 0.53,
  descender: 0.224,
  /** react-pdf places the baseline this far (em) below the text box top. */
  lineAscent: 1.044,
} as const;

/** A4 portrait (pt) and the page's vertical padding. */
export const PAGE = {
  height: 841.89,
  paddingVertical: 10,
  paddingHorizontal: 20,
} as const;

/** Vertical sizes (pt) used to pre-paginate practice blocks. */
export const BLOCK = {
  /** Gap above every practice block (row_wrapper marginTop). */
  marginTop: 10,
  /** Gap above each grid inside a block. */
  gap: 5,
  /** Height of the "学 (学习) | xué (n)" label line, rounded up. */
  labelHeight: 14,
  /** Height of the page header (logo is 30pt), rounded up. */
  headerHeight: 32,
} as const;

export const GRID = {
  cell: 36.5,
  pinyinHeight: PINYIN.fontSize * (PINYIN.ascender + PINYIN.descender) + 0.75,
  border: 0.75,
  borderColor: "#b5b5b5",
  guideColor: "#d9d9d9",
  guideWidth: 0.5,
  guideDash: "2 1.5",
} as const;

/** Cells draw only right/bottom edges; the line container draws top/left, so
 * neighbouring cells share one line instead of doubling up. */
const cellBase = {
  width: GRID.cell,
  height: GRID.cell,
  borderRightWidth: GRID.border,
  borderBottomWidth: GRID.border,
  borderColor: GRID.borderColor,
  justifyContent: "center" as const,
  alignItems: "center" as const,
  flexShrink: 0,
};

const lineBase = {
  flexDirection: "row" as const,
  borderTopWidth: GRID.border,
  borderLeftWidth: GRID.border,
  borderColor: GRID.borderColor,
  alignSelf: "flex-start" as const,
};

const style = StyleSheet.create({
  chines_font: {
    fontFamily: "MiSans",
  },
  page: {
    paddingVertical: PAGE.paddingVertical,
    paddingHorizontal: PAGE.paddingHorizontal,
    position: "relative",
  },
  watermark: {
    position: "absolute",
    fontSize: "30px",
    opacity: 0.5,
    left: "5%",
    fontWeight: "bold",
    color: "#e8e8e8",
  },
  header_container: {
    gap: "5px",
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  logo_text_container: {
    gap: "5px",
    flexDirection: "row",
    alignItems: "flex-start",
  },
  logo: {
    width: 30,
    height: 30,
  },
  header_text: {
    fontSize: "10px",
  },
  header_title: {
    fontSize: "15px",
    fontWeight: "bold",
    color: "#5c1e1e",
  },
  header_subtitle: {
    fontSize: "10px",
    color: "#b65039",
  },
  row_wrapper: {
    marginTop: BLOCK.marginTop,
  },
  meaning_contianer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  meaning_text: {
    fontSize: "10px",
  },
  pos_text: {
    fontStyle: "italic",
  },
  muted_text: {
    color: "#9a9a9a",
  },
  row_container: {
    flexDirection: "row",
    marginTop: "5px",
    justifyContent: "space-between",
  },
  grid_spaced: {
    marginTop: "5px",
  },
  cell_line_spaced: {
    ...lineBase,
    marginTop: "5px",
  },
  phinyin_row_cell: {
    ...cellBase,
    height: GRID.pinyinHeight,
  },
  // Positioned over a CellGrid cell's inner box.
  fallback_cell: {
    position: "absolute",
    width: GRID.cell - GRID.border,
    height: GRID.cell - GRID.border,
    justifyContent: "center",
    alignItems: "center",
  },
  fallback_char: {
    fontFamily: "MiSans",
    fontSize: 26,
    color: "#d4d4d4",
  },
  pinyin_text: {
    fontFamily: "MiSans",
    textAlign: "center",
    position: "absolute",
    left: 0,
  },
  // Guides fill the cell's inner (border-excluded) box.
  guides: {
    position: "absolute",
    top: 0,
    left: 0,
  },
});

export default style;

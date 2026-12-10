import { COLUMN_COUNT } from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/components/LivePreview/components/PdfDocument/components/Row/Row";
import {
  BLOCK,
  GRID,
  PAGE,
} from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/components/LivePreview/components/PdfDocument/pdf.style";

/** Extra room kept free on every sheet to absorb text-metric rounding. */
const SAFETY = 6;
const CONTENT_HEIGHT = PAGE.height - PAGE.paddingVertical * 2 - SAFETY;
const GRID_LINE = GRID.cell + GRID.border;

/**
 * Height (pt) of one practice block: label, stroke-order grid, optional
 * pinyin row and the tracing row. Mirrors the layout in Row.tsx.
 */
export const blockHeight = (strokeCount: number, hidePinyin: boolean) => {
  const strokeLines = Math.max(1, Math.ceil(strokeCount / COLUMN_COUNT));
  return (
    BLOCK.marginTop +
    BLOCK.labelHeight +
    BLOCK.gap +
    strokeLines * GRID.cell +
    GRID.border +
    (hidePinyin ? 0 : BLOCK.gap + GRID.pinyinHeight + GRID.border) +
    BLOCK.gap +
    GRID_LINE
  );
};

/**
 * Decides which blocks must start a new sheet so a block (label, strokes,
 * pinyin, tracing) is never split across sheets. Returns one flag per block.
 * The header repeats on every sheet, so each sheet starts with its height.
 */
export const breakFlags = (heights: number[]): boolean[] => {
  let used: number = BLOCK.headerHeight;
  return heights.map((h) => {
    if (used > BLOCK.headerHeight && used + h > CONTENT_HEIGHT) {
      used = BLOCK.headerHeight + h;
      return true;
    }
    used += h;
    return false;
  });
};

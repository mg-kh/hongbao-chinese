import type { TCard } from "@/hooks/global-data-fetching/useMyFlashcards";
import {
  MAX_LEAVES,
  type TRelationBranch,
} from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flash-map/relations";

export const CENTER = { w: 148, h: 72 };
export const LEAF = { w: 136, h: 54 };
/** Right-hand strip of a related card holding the "go to its map" arrow. */
export const LEAF_ARROW_W = 30;
export const HUB_H = 34;

/** Horizontal gap from the main card to the hubs, and hubs to the cards. */
const LEVEL_GAP = 64;
/** Vertical gap between stacked cards of one hub. */
const ROW_GAP = 10;
/** Extra vertical gap between two hubs' groups of cards. */
const GROUP_GAP = 22;
/** Room the hub column gets; a wider hub label just reaches into the gap. */
const HUB_COL_W = 80;
const PAD = 24;

type TPoint = { x: number; y: number };

export type TLeafNode = TPoint & {
  key: string;
  card: TCard | null;
  more: number;
  /** Line from the hub into this card. */
  edge: string;
};

export type THubNode = TPoint & {
  branch: TRelationBranch;
  /** Width of the hub pill. */
  w: number;
  /** Line from the main card to this hub. */
  edge: string;
  leaves: TLeafNode[];
};

export type TMapLayout = {
  hubs: THubNode[];
  viewBox: string;
  /** Natural size of the drawing, in viewBox units. */
  width: number;
  height: number;
};

/** Pill width for a hub: a round chip for a character, wider for pinyin. */
export const hubWidth = (branch: TRelationBranch) =>
  branch.kind === "char" ? HUB_H + 8 : branch.syllable.length * 8.5 + 26;

/**
 * Rectangle path with only its `side` corners rounded - the two halves of a
 * related card share a straight edge in the middle.
 */
export const roundedRect = (
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  side: "left" | "right",
) =>
  side === "left"
    ? `M ${x + w} ${y} H ${x + r} Q ${x} ${y} ${x} ${y + r} V ${y + h - r} Q ${x} ${y + h} ${x + r} ${y + h} H ${x + w} Z`
    : `M ${x} ${y} H ${x + w - r} Q ${x + w} ${y} ${x + w} ${y + r} V ${y + h - r} Q ${x + w} ${y + h} ${x + w - r} ${y + h} H ${x} Z`;

/** Horizontal S-curve between two points. */
const sCurve = (a: TPoint, b: TPoint) => {
  const mid = (a.x + b.x) / 2;
  return `M ${a.x} ${a.y} C ${mid} ${a.y} ${mid} ${b.y} ${b.x} ${b.y}`;
};

/**
 * Left-to-right tree: the main card on the left at (0, 0), a column of hubs
 * to its right - one per shared character / syllable - and each hub's
 * related cards in a column further right, the group centred on its hub.
 */
export const layoutMap = (branches: TRelationBranch[]): TMapLayout => {
  const mainRight = CENTER.w / 2;
  const hubX = mainRight + LEVEL_GAP + HUB_COL_W / 2;
  const leafLeft = hubX + HUB_COL_W / 2 + LEVEL_GAP;
  const leafX = leafLeft + LEAF.w / 2;

  const groups = branches.map((branch) => {
    const shown = branch.cards.slice(0, MAX_LEAVES);
    const more = branch.cards.length - shown.length;
    const items: { key: string; card: TCard | null; more: number }[] = [
      ...shown.map((card) => ({ key: card.id, card, more: 0 })),
      ...(more > 0 ? [{ key: `${branch.key}:more`, card: null, more }] : []),
    ];
    return {
      branch,
      items,
      h: items.length * LEAF.h + (items.length - 1) * ROW_GAP,
    };
  });
  const totalH =
    groups.reduce((n, g) => n + g.h, 0) +
    Math.max(0, groups.length - 1) * GROUP_GAP;

  // groups stacked top to bottom, the whole stack centred on the main card
  let top = -totalH / 2;
  const hubs: THubNode[] = groups.map(({ branch, items, h }) => {
    const y = top + h / 2;
    const w = hubWidth(branch);
    const hubRight = { x: hubX + w / 2, y };
    const leaves: TLeafNode[] = items.map((item, j) => {
      const ly = top + LEAF.h / 2 + j * (LEAF.h + ROW_GAP);
      return {
        ...item,
        x: leafX,
        y: ly,
        edge: sCurve(hubRight, { x: leafLeft, y: ly }),
      };
    });
    top += h + GROUP_GAP;
    return {
      branch,
      x: hubX,
      y,
      w,
      edge: sCurve({ x: mainRight, y: 0 }, { x: hubX - w / 2, y }),
      leaves,
    };
  });

  const left = -CENTER.w / 2 - PAD;
  const right = leafLeft + LEAF.w + PAD;
  const halfH = Math.max(totalH, CENTER.h) / 2 + PAD;

  return {
    hubs,
    viewBox: `${left} ${-halfH} ${right - left} ${2 * halfH}`,
    width: right - left,
    height: 2 * halfH,
  };
};

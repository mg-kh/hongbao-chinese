// Static layout (SVG units): center card on the left, a hub per shared
// character in the middle, the related words on the right.
export const W = 600;
export const H = 340;
export const CENTER = { x: 110, y: H / 2, w: 140, h: 76 };
export const HUB = { x: 290, w: 48, h: 38 };
export const LEAF = { x: 380, w: 150, h: 48, gap: 56 };
export const HUB_Y = [90, 250];

export const curve = (x1: number, y1: number, x2: number, y2: number) => {
  const mid = (x1 + x2) / 2;
  return `M${x1},${y1} C${mid},${y1} ${mid},${y2} ${x2},${y2}`;
};

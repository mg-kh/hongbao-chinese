type ChromiumNavigator = Navigator & {
  userAgentData?: { brands?: { brand: string }[] };
};

/**
 * Only Chromium renders SVG filters inside `backdrop-filter`. Elsewhere the
 * glass stays plain frosted (the CSS fallback). Users asking for reduced
 * transparency also get the fallback.
 */
export const supportsBackdropRefraction = () => {
  if (typeof window === "undefined") return false;
  const brands = (navigator as ChromiumNavigator).userAgentData?.brands;
  const chromium = !!brands?.some((b) => b.brand === "Chromium");
  const reduced = window.matchMedia?.(
    "(prefers-reduced-transparency: reduce)",
  ).matches;
  return chromium && !reduced;
};

/** Signed distance from a point to a rounded rect's edge (negative = inside). */
const roundedRectSdf = (
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) => {
  const qx = Math.abs(x - w / 2) - (w / 2 - r);
  const qy = Math.abs(y - h / 2) - (h / 2 - r);
  return (
    Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) +
    Math.min(Math.max(qx, qy), 0) -
    r
  );
};

/**
 * Displacement map for `feDisplacementMap` (R = x, G = y, 128 = no shift).
 * Inside the bezel the backdrop is sampled from further *inward* along the
 * edge normal with a convex falloff - the way a rounded glass rim bends
 * light, so content near the edge looks stretched / magnified.
 */
export const buildDisplacementMap = (
  w: number,
  h: number,
  radius: number,
  bezel: number,
) => {
  const scale = 0.5; // half resolution - the map is smooth, feImage upsamples
  const cw = Math.max(1, Math.round(w * scale));
  const ch = Math.max(1, Math.round(h * scale));
  const canvas = document.createElement("canvas");
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const img = ctx.createImageData(cw, ch);
  const r = Math.min(radius, w / 2, h / 2);
  const sdf = (x: number, y: number) => roundedRectSdf(x, y, w, h, r);

  for (let j = 0; j < ch; j++) {
    for (let i = 0; i < cw; i++) {
      const x = (i + 0.5) / scale;
      const y = (j + 0.5) / scale;
      const d = -sdf(x, y);
      let dx = 0;
      let dy = 0;

      if (d > 0 && d < bezel) {
        let nx = sdf(x + 1, y) - sdf(x - 1, y);
        let ny = sdf(x, y + 1) - sdf(x, y - 1);
        const len = Math.hypot(nx, ny) || 1;
        nx /= len;
        ny /= len;
        const t = 1 - d / bezel;
        const strength = t * t;
        dx = -nx * strength;
        dy = -ny * strength;
      }

      const p = (j * cw + i) * 4;
      img.data[p] = 128 + dx * 127;
      img.data[p + 1] = 128 + dy * 127;
      img.data[p + 2] = 128;
      img.data[p + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL();
};

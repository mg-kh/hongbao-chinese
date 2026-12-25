import { G, Path, Svg, Text, View } from "@react-pdf/renderer";
import React from "react";
import style, {
  GRID,
} from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/components/LivePreview/components/PdfDocument/pdf.style";

/** One cell: filled paths (strokes) or, without stroke data, a glyph. */
export type Cell = { paths: { d: string; fill: string }[] } | { char: string };

interface Props {
  cells: Cell[];
  columns: number;
}

const B = GRID.border;
const C = GRID.cell;
/** Cell box inside its right/bottom border. */
const INNER = C - B;
/** hanzi-writer paths: 1024 em box, y-up, baseline at y=900. */
const GLYPH = 30;
const GLYPH_PAD = (INNER - GLYPH) / 2;
const GLYPH_SCALE = GLYPH / 1024;

const r = (n: number) => +n.toFixed(3);

/**
 * A whole grid of 米字格 cells as ONE Svg: borders and guides are each a
 * single path, strokes are grouped per cell. react-pdf's cost is per node
 * (layout + style resolution), so this is far cheaper than a View + two Svgs
 * per cell, and it draws the same lines as the old border-box layout:
 * container top/left border, each cell its right/bottom border.
 */
const CellGrid: React.FC<Props> = ({ cells, columns }) => {
  const lines = Math.ceil(cells.length / columns);
  const fullCols = Math.min(cells.length, columns);
  const width = B + fullCols * C;
  const height = B + lines * C;

  let borders = `M0 ${r(B / 2)}H${r(width)}M${r(B / 2)} 0V${r(height)}`;
  let guides = "";
  cells.forEach((_, k) => {
    const x = B + (k % columns) * C;
    const y = B + Math.floor(k / columns) * C;
    const right = r(x + INNER + B / 2);
    const bottom = r(y + INNER + B / 2);
    borders += `M${right} ${r(y - B)}V${r(y + C)}M${r(x - B)} ${bottom}H${r(x + C)}`;
    const mx = r(x + INNER / 2);
    const my = r(y + INNER / 2);
    const x2 = r(x + INNER);
    const y2 = r(y + INNER);
    guides +=
      `M${r(x)} ${my}H${x2}M${mx} ${r(y)}V${y2}` +
      `M${r(x)} ${r(y)}L${x2} ${y2}M${x2} ${r(y)}L${r(x)} ${y2}`;
  });

  return (
    <View style={{ width, height }}>
      <Svg viewBox={`0 0 ${width} ${height}`} style={{ width, height }}>
        <Path
          d={guides}
          fill="none"
          stroke={GRID.guideColor}
          strokeWidth={GRID.guideWidth}
          strokeDasharray={GRID.guideDash}
        />
        <Path
          d={borders}
          fill="none"
          stroke={GRID.borderColor}
          strokeWidth={B}
        />
        {cells.map((cell, k) =>
          "paths" in cell ? (
            <G
              key={k}
              transform={`translate(${r(B + (k % columns) * C + GLYPH_PAD)}, ${r(
                B + Math.floor(k / columns) * C + GLYPH_PAD,
              )}) scale(${GLYPH_SCALE}) translate(0, 900) scale(1, -1)`}
            >
              {cell.paths.map((p, i) => (
                <Path key={i} d={p.d} fill={p.fill} />
              ))}
            </G>
          ) : null,
        )}
      </Svg>
      {/* Glyph fallback (no stroke data): text can't use CJK fonts in Svg. */}
      {cells.map((cell, k) =>
        "char" in cell ? (
          <View
            key={k}
            style={[
              style.fallback_cell,
              {
                left: B + (k % columns) * C,
                top: B + Math.floor(k / columns) * C,
              },
            ]}
          >
            <Text style={style.fallback_char}>{cell.char}</Text>
          </View>
        ) : null,
      )}
    </View>
  );
};

export default CellGrid;

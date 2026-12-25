import { roundRect } from "@/app/[locale]/games/word-defense/engine/CanvasRenderer";

/**
 * Draws the shareable score card (1080x1350, the 4:5 size Instagram and
 * Facebook feeds show uncropped) on an off-screen canvas. Nothing is stored:
 * the image only exists as the returned blob.
 */

const FONT = `"MiSans", "PingFang SC", "Noto Sans SC", system-ui, sans-serif`;
const W = 1080;
const H = 1350;

export type TScoreCardData = {
  title: string;
  subtitle: string;
  scoreLabel: string;
  score: number;
  rank: string;
  stats: { label: string; value: string }[];
  footer: string;
  date: string;
  /** Backdrop gradient, top-left to bottom-right. Defaults to HongBao red. */
  background?: [string, string, string];
};

const RED_BACKGROUND: [string, string, string] = [
  "#d91e26",
  "#8c1515",
  "#3d0f0f",
];

export const drawScoreCard = async (data: TScoreCardData): Promise<Blob> => {
  // make sure MiSans is loaded, or the card falls back to a system font
  if (typeof document !== "undefined" && document.fonts) {
    await Promise.all([
      document.fonts.load(`800 80px "MiSans"`, data.title + "红包福"),
      document.fonts.load(
        `600 40px "MiSans"`,
        data.stats.map((s) => s.label).join(""),
      ),
    ]).catch(() => undefined);
  }

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  // backdrop
  const bg = ctx.createLinearGradient(0, 0, W, H);
  const [from, via, to] = data.background ?? RED_BACKGROUND;
  bg.addColorStop(0, from);
  bg.addColorStop(0.6, via);
  bg.addColorStop(1, to);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // soft gold glow behind the score
  const glow = ctx.createRadialGradient(W / 2, 520, 40, W / 2, 520, 560);
  glow.addColorStop(0, "rgba(255,208,77,0.35)");
  glow.addColorStop(1, "rgba(255,208,77,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // scattered coin pattern
  ctx.fillStyle = "rgba(255,208,77,0.08)";
  for (let i = 0; i < 40; i++) {
    const x = (i * 197) % W;
    const y = (i * 331) % H;
    ctx.beginPath();
    ctx.arc(x, y, 10 + (i % 4) * 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // double gold frame
  ctx.strokeStyle = "#ffd04d";
  ctx.lineWidth = 6;
  roundRect(ctx, 40, 40, W - 80, H - 80, 48);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(255,208,77,0.55)";
  roundRect(ctx, 62, 62, W - 124, H - 124, 36);
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // seal
  ctx.fillStyle = "#ffd04d";
  ctx.beginPath();
  ctx.arc(W / 2, 180, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#b71c1c";
  ctx.font = `800 68px ${FONT}`;
  ctx.fillText("福", W / 2, 184);

  ctx.fillStyle = "#fff4d6";
  ctx.font = `800 66px ${FONT}`;
  ctx.fillText(data.title, W / 2, 310, W - 200);
  ctx.fillStyle = "rgba(255,244,214,0.75)";
  ctx.font = `600 32px ${FONT}`;
  ctx.fillText(data.subtitle, W / 2, 370, W - 200);

  // score
  ctx.fillStyle = "rgba(255,244,214,0.7)";
  ctx.font = `700 30px ${FONT}`;
  ctx.fillText(data.scoreLabel.toUpperCase(), W / 2, 470);
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.35)";
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 10;
  const scoreGrad = ctx.createLinearGradient(0, 500, 0, 660);
  scoreGrad.addColorStop(0, "#fff4d6");
  scoreGrad.addColorStop(1, "#ffd04d");
  ctx.fillStyle = scoreGrad;
  ctx.font = `800 190px ${FONT}`;
  ctx.fillText(data.score.toLocaleString("en-US"), W / 2, 580, W - 180);
  ctx.restore();

  // rank ribbon
  ctx.font = `800 40px ${FONT}`;
  const rankW = Math.min(ctx.measureText(data.rank).width + 100, W - 200);
  ctx.fillStyle = "#ffd04d";
  roundRect(ctx, (W - rankW) / 2, 690, rankW, 80, 40);
  ctx.fill();
  ctx.fillStyle = "#8c1515";
  ctx.fillText(data.rank, W / 2, 731, rankW - 60);

  // 2x2 stats grid
  const cellW = 400;
  const cellH = 170;
  const gap = 32;
  const gridX = (W - cellW * 2 - gap) / 2;
  const gridY = 810;
  data.stats.slice(0, 4).forEach((stat, i) => {
    const x = gridX + (i % 2) * (cellW + gap);
    const y = gridY + Math.floor(i / 2) * (cellH + gap);
    ctx.fillStyle = "rgba(42,10,10,0.38)";
    roundRect(ctx, x, y, cellW, cellH, 28);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,208,77,0.4)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#ffd04d";
    ctx.font = `800 68px ${FONT}`;
    ctx.fillText(stat.value, x + cellW / 2, y + 70, cellW - 40);
    ctx.fillStyle = "rgba(255,244,214,0.8)";
    ctx.font = `600 28px ${FONT}`;
    ctx.fillText(stat.label, x + cellW / 2, y + 130, cellW - 40);
  });

  ctx.fillStyle = "rgba(255,244,214,0.85)";
  ctx.font = `700 30px ${FONT}`;
  ctx.fillText(data.footer, W / 2, H - 118, W - 200);
  ctx.fillStyle = "rgba(255,244,214,0.55)";
  ctx.font = `500 24px ${FONT}`;
  ctx.fillText(data.date, W / 2, H - 80);

  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("toBlob failed"))),
      "image/png",
    ),
  );
};

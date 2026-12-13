import { type DrawingContext, terrainGrid } from "./relief";

/** Identical resolution and projection on both rendering paths. */
export type Surface = HTMLCanvasElement | OffscreenCanvas;
export type Viewport = { w: number; h: number; dpr: number };

export function sizeField(canvas: Surface, { w, h, dpr }: Viewport) {
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx || !w || !h) return;
  const ratio = Math.min(dpr, 2, 2600 / w, Math.sqrt(3200000 / (w * h)));
  const width = Math.round(w * ratio);
  const height = Math.round(h * ratio);
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  ctx.setTransform(width / w, 0, 0, height / h, 0, 0);
  return { ctx, w, h, radius: Math.min(h * .112, w * .142) };
}

export function makeTerrain(ctx: DrawingContext, w: number, h: number) {
  const rows = w < 800 ? 80 : 104;
  const columns = Math.min(460, Math.max(172, Math.ceil(w / 3.8)));
  const terrainHeight = Math.min(h, w * 1.35);
  const grid = terrainGrid(columns);
  const xs = new Float64Array(columns + 1);
  const pass = Float64Array.from({ length: columns + 1 }, (_, i) =>
    h * (.68 + .32 * Math.cos((i / columns - .5) * Math.PI * 2) ** 4));

  return (time: number, t: number, reveal: number, mouseX: number, mouseY: number) => {
    const phase = time * .00027 + t * .81;
    grid.prepare(phase + mouseY * .12, mouseX * .016);
    const span = w * (1.022 + reveal * .85);
    const left = Math.floor(columns * (.5 - w / (2 * span)));
    const right = columns - left;
    for (let i = left; i <= right; i++) xs[i] = (i / columns - .5) * span + w / 2;
    // The sum of the wave amplitudes is .2239. Even the tallest peak
    // cannot enter the frame below this depth as the foreground sinks.
    const lastGround = h + 1 + terrainHeight * .224 - reveal * h * .68;
    ctx.strokeStyle = "#fff";
    ctx.fillStyle = "#000";
    // Only paint as far down as the last contour. Everything below is
    // already black, so there is no need to fill half the screen 104 times.
    let previousBottom = h;
    for (let j = 0; j <= rows; j++) {
      const depth = j / rows;
      const ground = h * (.662 + depth * .435);
      if (ground > lastGround) break;
      const heights = grid.sample(depth + t * .24, left, right);
      let bottom = 0;
      let top = h + 2;
      ctx.beginPath();
      for (let i = left; i <= right; i++) {
        const y = ground + terrainHeight * heights[i] + reveal * pass[i];
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
        ctx.lineTo(xs[i], y);
      }
      if (top > h + 1) continue;
      const highlight = j % 9 === 0;
      ctx.lineWidth = highlight ? 1.28 : .73;
      ctx.globalAlpha = Math.min(1, .53 + .32 * Math.sin(depth * Math.PI * 5.12 + phase) ** 2 + (highlight ? .31 : 0));
      ctx.stroke();
      const floor = Math.max(previousBottom, bottom) + 2;
      ctx.lineTo(w + 1, floor);
      ctx.lineTo(-1, floor);
      ctx.globalAlpha = 1;
      ctx.fill();
      previousBottom = bottom;
    }
  };
}

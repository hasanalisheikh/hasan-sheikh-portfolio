import type { DrawingContext } from "./relief";
import { GLYPHS } from "./glyphs";
import { chapterFrame, progress } from "./motion";

/** Build the two signs out of the very same pixel alphabet as the name.
 * Each block has a fixed point on the lake from which it lifts off. */
function chapterBlocks(text: string, columns: number) {
  return [...text].flatMap((ch, letter) =>
    GLYPHS[ch].flatMap((bits, y) => [...bits].flatMap((bit, x) => {
      if (bit !== "1") return [];
      const column = letter * 7 + x;
      const seed = ((column * 31 + y * 17) % 43) / 43;
      return [{
        x: column + .5 - columns / 2, y: y - 3, seed,
        offset: .5 + .5 * Math.sin(column * .18 + y * .24),
      }];
    })),
  );
}

// Only the screen projection changes when a browser toolbar retracts.
const signs = new Map<string, ReturnType<typeof chapterBlocks>>();

export function makeChapter(text: string, top: number, width: number, height: number) {
  const columns = text.length * 7 - 2;
  const unit = Math.min(width * (width < 800 ? .91 : .81) / columns, height * .025);
  const row = Math.min(height * .023, unit * (width < 800 ? 1.48 : 1.08));
  let blocks = signs.get(text);
  if (!blocks) {
    blocks = chapterBlocks(text, columns);
    signs.set(text, blocks);
  }
  return { top, blocks, unit, row };
}

export function drawChapter(
  ctx: DrawingContext, sign: ReturnType<typeof makeChapter>, t: number,
  w: number, h: number, horizon: number, vanishing: number, time: number,
) {
  const frame = chapterFrame(t);
  if (frame.visibility === 0) return;
  const { unit, row, blocks } = sign;
  const center = h * (.29 - .33 * t);
  const fade = 1 - progress(t, .04, .35);
  const faces = new Path2D();
  ctx.save();
  for (const b of blocks) {
    const join = progress(frame.assembled, .02 + b.offset * .26, .74 + b.seed * .26);
    const water = horizon + h * (.044 + .41 * b.seed);
    const out = frame.exit;
    const lift = 1 - join;
    const x = w / 2 + b.x * unit * frame.scale;
    const y = center + b.y * row * frame.scale;
    const px = x + lift * ((vanishing - x) * .68 + (b.seed - .5) * w * .12) * (1 - out);
    const py = y + lift * ((water - y) * (1 - out) - h * out * (.2 + b.seed * .55));
    const bw = 1 + (unit * frame.scale - 1) * join;
    const bh = 1 + (row * frame.scale - 1) * join;
    const alpha = frame.visibility * (.58 + .42 * join);
    // The sides point back to the camera's vanishing point.
    ctx.globalAlpha = alpha * .8;
    ctx.fillStyle = "#666";
    ctx.fillRect(px - bw * .5 + (vanishing - px) * .009, py - bh * .5 + bh * .22, bw, bh);
    ctx.fillStyle = "#fff";
    ctx.globalAlpha = alpha;
    const left = Math.round(px - bw * .5);
    const upper = Math.round(py - bh * .5);
    faces.rect(left, upper, Math.max(1, Math.round(px + bw * .5) - left), Math.max(1, Math.round(py + bh * .5) - upper));

    // A broken mirror image, rippling below the horizon.
    if (join * fade > 0) {
      const reflected = horizon + (horizon - y) * .55;
      for (let j = 0; j < 3; j++) {
        const line = reflected + (j - 1) * row * .25;
        const ripple = Math.sin(line * .6 + time + b.x * .13) * unit * .6;
        ctx.globalAlpha = join * fade * (.07 + .22 * b.seed);
        ctx.fillRect(x - unit * .5 + ripple, line, unit * (1 + .4 * b.offset), Math.max(1, row * .095));
      }
    }
  }
  ctx.fillStyle = "#fff";
  ctx.globalAlpha = frame.visibility;
  ctx.fill(faces);
  ctx.restore();
}

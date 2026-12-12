import { pixelRows } from "@/components/pixel-word";
import { drawChapter, makeChapter } from "./chapters";
import { flight, progress, transfer } from "./motion";
import { makeTerrain, sizeField } from "./hero";
import { sun } from "./relief";
import { makeValley } from "./valley";

export function createField(canvas: HTMLCanvasElement, name: SVGSVGElement) {
  const view = sizeField(canvas);
  if (!view) return;
  const { ctx, w, h, radius } = view;
  const terrain = makeTerrain(ctx, w, h);
  const valley = makeValley(ctx, w, h);
  const chapters = [...document.querySelectorAll<HTMLElement>("[data-chapter]")].map(el =>
    makeChapter(el.dataset.chapter!, (el.getBoundingClientRect().top + window.scrollY) / h, w, h));
  const stops = chapters.map(chapter => chapter.top);
  const end = document.documentElement.scrollHeight / h - 1;
  const bounds = name.getBoundingClientRect();
  const scale = bounds.width / name.viewBox.baseVal.width;
  const blocks = [...name.querySelectorAll<SVGGElement>("[data-word]")].flatMap(
    group => pixelRows(group.dataset.word!, Number(group.dataset.top)).flat()
  );
  const pixels = blocks.map((box, i) => {
    return {
      left: bounds.left + (box.x + box.width / 2) * scale,
      top: bounds.top + window.scrollY + (box.y + box.height / 2) * scale,
      w: box.width * scale, h: box.height * scale,
      row: box.y / name.viewBox.baseVal.height,
      stagger: ((i * 41) % 79) / 79,
    };
  });

  return function draw(scroll: number, time: number, mouseX: number, mouseY: number) {
    const t = scroll / h;
    const camera = flight(t, stops);
    const { reveal, chapter, distance } = camera;
    const arrival = progress(t, end - .95, end);
    const vx = w * (.5 + (camera.vanishing - .5) * (1 - arrival) + mouseX * .012);
    const landing = w < 800 ? .766 : .815;
    const horizon = h * (camera.horizon + (landing - camera.horizon) * arrival + mouseY * .017 * reveal);
    const r = radius * (1 - reveal * (.54 - .34 * chapter - .28 * arrival));
    const seconds = time * .001;
    const dz = distance + seconds * .038;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, w, h);
    valley.sky(vx, horizon, dz, seconds, reveal);
    sun(ctx, vx, horizon - r * .47 * reveal, r, 0);
    if (reveal > 0) {
      const opening = progress(reveal, 0, .24);
      valley.water(vx, horizon, r, dz, seconds, opening);
      valley.land(vx, horizon, dz, (.95 + .38 * chapter) * opening,
        Math.sin(t * 2.9) * .042 * (1 - chapter) * (1 - arrival));
    } else if (time > 0) {
      valley.warm(dz);
    }

    if (reveal < 1) terrain(time, t, reveal, mouseX, mouseY);

    if (t > .035 && t < .65) {
      ctx.fillStyle = "#fff";
      for (const pixel of pixels) {
        const p = transfer(t, pixel.row, pixel.stagger);
        if (p === 1) continue;
        const size = (1 - p) ** 2;
        const width = 1 + (pixel.w - 1) * size;
        const height = 1 + (pixel.h - 1) * size;
        const x = pixel.left * (1 - p) + vx * p + (pixel.stagger - .5) * w * p * (1 - p);
        const y = (pixel.top - scroll) * (1 - p) + horizon * p - h * Math.sin(p * Math.PI) * pixel.stagger * .16;
        ctx.globalAlpha = 1 - p ** 5;
        ctx.fillRect(Math.round(x - width / 2), Math.round(y - height / 2), Math.ceil(width), Math.ceil(height));
      }
      ctx.globalAlpha = 1;
    }

    // The light falls off behind reading areas, opening up at each heading.
    const shade = reveal * (1 - chapter) * (1 - arrival);
    if (shade > 0) {
      ctx.fillStyle = `rgba(0,0,0,${shade * .23})`;
      ctx.fillRect(0, 0, w, h);
    }
    for (const sign of chapters) {
      drawChapter(ctx, sign, t - sign.top, w, h, horizon, vx, seconds);
    }
    return { x: vx, y: horizon };
  };
}

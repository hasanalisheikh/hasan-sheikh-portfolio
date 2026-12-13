import { type DrawingContext, terrainGrid } from "./relief";
import { progress } from "./motion";

const spacing = .037;
const waveLengths = Float64Array.from({ length: 385 }, (_, i) => .03 + .48 * Math.sin(i * 4.29) ** 4);
const far = 8;
const samples = 212;
const lateral = Float32Array.from({ length: samples }, (_, i) => .0025 * i + .00034 * i * i);

// The banks use fixed lateral coordinates. Compute their wave angles and
// shoreline falloff once, then only update depth when a new ridge enters.
const positions = Float64Array.from(lateral, u => u * .22);
const falloff = Float64Array.from(lateral, u => 1 - Math.exp(-3.7 * u));
function bankGrid(side: number) {
  const grid = terrainGrid(samples - 1, positions);
  grid.prepare(side, side * .36);
  return grid;
}
const leftBank = bankGrid(-1);
const rightBank = bankGrid(1);

/** Independent of viewport dimensions, so mobile browser chrome and font
 * changes don't force the entire valley to be generated again. */
const sections = new Map<number, { bank: number; heights: Float32Array }>();
function ridge(key: number) {
  const cached = sections.get(key);
  if (cached) return cached;
  const z = Math.abs(key) * spacing;
  const side = Math.sign(key);
  const bank = .34 + .06 * Math.sin(z * 2.8 + side) + side * .125 * Math.sin(z * 1.65);
  const peak = .91 + .18 * Math.sin(z * 1.83 + side * 1.67);
  const row = (side < 0 ? leftBank : rightBank).sample(z * .125);
  const heights = new Float32Array(samples);
  for (let i = 0; i < samples; i++) {
    const u = lateral[i];
    const range = .48 + .45 * Math.sin(u * 3.9 + z * 1.75 + side * 4) ** 2;
    heights[i] = (.36 + .39 * u + .47 * range + 1.95 * row[i]) * falloff[i] * peak;
  }
  const strip = { bank, heights };
  sections.set(key, strip);
  return strip;
}

export function makeValley(ctx: DrawingContext, w: number, h: number) {
  const relief = Math.min(h, w * 1.24);
  // Spread the first valley's geometry over idle hero frames. The first
  // wheel or touch event used to generate 90,000 vertices in one frame.
  let prepared = 0;
  function trim(near: number, end: number) {
    if (sections.size <= 2200) return;
    for (const key of sections.keys()) {
      if (Math.abs(key) < near - 300 || Math.abs(key) > end + 300) sections.delete(key);
    }
  }
  function warm(distance: number) {
    const end = Math.floor((distance + far) / spacing);
    const near = Math.floor(distance / spacing);
    trim(near, end);
    prepared = Math.max(prepared, near);
    // Have both banks ready in the first dozen idle frames, including
    // when someone starts scrolling shortly after landing on the page.
    for (let i = 0; i < 18 && prepared < end; i++) {
      prepared++;
      ridge(prepared);
      ridge(-prepared);
    }
  }
  const stars = Array.from({ length: Math.round(Math.min(425, w * .35)) }, (_, i) => ({
    angle: i * 2.39996,
    dx: w * Math.cos(i * 2.39996),
    dy: h * Math.abs(Math.sin(i * 2.39996)),
    seed: (i * 137.451) % 1,
    size: .55 + (i % 7) * .16,
  }));

  // Short rays with a one-pixel core repeat the shape of the brightest stars
  // in the water. Both layers are projected from the same horizon.
  function glint(x: number, y: number, radius: number, brightness: number) {
    ctx.globalAlpha = brightness * .48;
    ctx.fillRect(x - radius, y, 2 * radius, .8);
    ctx.fillRect(x, y - radius, .8, 2 * radius);
    ctx.globalAlpha = brightness;
    ctx.fillRect(x - .7, y - .7, 2.1, 2.1);
  }

  function meteors(time: number, distance: number) {
    const phase = time / 6.8 + distance * .21;
    const cycle = Math.floor(phase);
    const t = (phase - cycle) * 4.6;
    if (t >= 1 || t === 0) return;
    const side = cycle % 2 ? -1 : 1;
    const dx = side * Math.min(w * .36, h * .52);
    const dy = Math.min(h * .17, w * .24);
    const x = w * (side === 1 ? .015 : .985) + dx * t;
    const y = h * (.045 + .032 * Math.sin(cycle * 5.1)) + dy * t;
    const tail = .4 * Math.sin(Math.PI * .8 * t);
    const light = Math.sin(t * Math.PI) ** 2;
    const trail = ctx.createLinearGradient(x - dx * tail, y - dy * tail, x, y);
    trail.addColorStop(0, "#ffffff00");
    trail.addColorStop(.76, "#ffffff52");
    trail.addColorStop(1, "#fff");
    ctx.strokeStyle = trail;
    ctx.lineWidth = 1;
    ctx.globalAlpha = light;
    ctx.beginPath();
    ctx.moveTo(x - dx * tail, y - dy * tail);
    ctx.lineTo(x, y);
    ctx.stroke();
    glint(x, y, 3.2, light);
  }

  function sky(vx: number, horizon: number, distance: number, time: number, alpha: number) {
    ctx.save();
    const glow = ctx.createRadialGradient(vx, horizon, 0, vx, horizon, .68 * h);
    glow.addColorStop(0, "#494949");
    glow.addColorStop(.16, "#202020");
    glow.addColorStop(.56, "#080808");
    glow.addColorStop(1, "#000");
    ctx.globalAlpha = alpha;
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, horizon);
    ctx.fillStyle = "#fff";
    for (const { angle, dx, dy, seed, size } of stars) {
      const z = (seed + distance * .086 + time * .003) % 1;
      const depth = .045 + z * z;
      const x = vx + dx * depth;
      const y = horizon - dy * depth;
      if (x < 0 || x > w || y < 0) continue;
      ctx.globalAlpha = (.32 + .68 * alpha) * Math.sin(Math.PI * z) * (.58 + .32 * Math.sin(time + angle));
      ctx.fillRect(x, y, size, size);
      if (seed > .966) {
        const flash = Math.cos(time * .73 + angle) ** 12;
        glint(x, y, 2 + flash * 4, ctx.globalAlpha * (.6 + .4 * flash));
      }
    }
    meteors(time, distance);
    ctx.restore();
  }

  function water(vx: number, horizon: number, radius: number, distance: number, time: number, opening: number) {
    const depth = h - horizon;
    const gradient = ctx.createLinearGradient(0, horizon, 0, h);
    gradient.addColorStop(0, "#363636");
    gradient.addColorStop(.1, "#151515");
    gradient.addColorStop(.65, "#030303");
    gradient.addColorStop(1, "#000");
    ctx.globalAlpha = opening;
    ctx.fillStyle = gradient;
    ctx.fillRect(0, horizon, w, depth);
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, horizon, w, 1);
    // Perspective-correct ripples. The light breaks into long dashes nearest
    // the camera, and fine horizontal lines at the foot of the sun.
    for (let i = 0; i < waveLengths.length; i++) {
      const wave = (i / waveLengths.length + distance * .14 + time * .012) % 1;
      const k = wave ** 2;
      const y = horizon + k * depth;
      const drift = Math.sin(i * 14.4 + time * .62) * Math.cos(i * 7.33 + time * .8);
      const spread = radius * (.95 + k * 1.8);
      const x = vx + spread * drift;
      const length = (1 + spread * waveLengths[i]) * (.36 + .68 * wave);
      ctx.globalAlpha = opening * (.25 + .7 * Math.cos(i * 4.4 + time) ** 2) * (1 - k) * (1 - Math.abs(drift) * .77);
      ctx.fillRect(x - length / 2, y, length, .65 + k * 1.3);
      if (i % 17 === 0 && wave > .17) {
        const flash = Math.cos(time * 1.7 + i) ** 14;
        glint(x, y, 4 * (1 + k), opening * flash * Math.sin(Math.PI * wave));
      }
      if (i % 3 === 0) {
        ctx.globalAlpha = opening * .15 * (1 - k);
        ctx.fillRect(vx + w * drift * .75, y, length * 2.4, .75);
      }
    }
    ctx.globalAlpha = 1;
  }

  function land(vx: number, horizon: number, distance: number, light: number, bankAngle: number) {
    const end = Math.floor((distance + far) / spacing);
    const near = Math.ceil((distance + .104) / spacing);
    // Retain only a short stretch of cached terrain on long idle sessions.
    trim(near, end);
    ctx.fillStyle = "#000";
    ctx.strokeStyle = "#fff";
    for (let index = end; index >= near; index--) {
      const z = index * spacing;
      const ahead = z - distance;
      const scale = .55 / ahead;
      const fog = progress(ahead, far, far - 2) * progress(ahead, .104, .35);
      const shore = horizon + h * .49 * scale;
      for (let side = -1; side <= 1; side += 2) {
        const strip = ridge(index * side);
        const step = side * w * scale;
        const start = vx + step * strip.bank;
        const edge = side === 1 ? w + 1 : -1;
        if ((start - edge) * side > 0) continue;
        ctx.beginPath();
        ctx.moveTo(start, shore);
        for (let i = 1; i < samples; i++) {
          const x = start + lateral[i] * step;
          const y = shore - strip.heights[i] * relief * scale + bankAngle * (x - vx);
          ctx.lineTo(x, y);
          if ((x - edge) * side >= 0) break;
        }
        // The return to shore is outside the viewport. Fill implicitly
        // closes the waterline, whereas stroke leaves it open. This saves
        // two Path2D allocations and a copy for every contour.
        ctx.lineTo(edge, shore);
        ctx.globalAlpha = fog;
        ctx.fill();
        const highlight = index % 7 === 0;
        ctx.globalAlpha = Math.min(1, fog * light * (.2 + .55 * Math.sqrt(Math.min(1, scale))) * (highlight ? 1.25 : .77));
        ctx.lineWidth = highlight ? 1.21 : .78;
        ctx.stroke();
        if (shore < h) {
          ctx.globalAlpha = fog * light * (.18 + .34 * Math.sin(z * 31) ** 2);
          ctx.fillStyle = "#ccc";
          const glint = 1 + scale * w * .021;
          ctx.fillRect(start - (side > 0 ? glint : 0), shore, glint, Math.min(1.3, scale * 3));
          ctx.fillStyle = "#000";
        }
      }
    }
    ctx.globalAlpha = 1;
  }
  return { sky, water, land, warm };
}

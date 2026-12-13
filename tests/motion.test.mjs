import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import sharp from "sharp";
import { logoAlpha } from "../lib/logo.ts";
import { projects } from "../lib/data.ts";
import { progress, scan, transfer, chapterFrame, flight, projection, creditFrame, entrance } from "../lib/motion.ts";

test("scrolling backward samples the same frame without timers", () => {
  assert.deepEqual([0, 20, 50, 80, 100, 50, 0].map(y => progress(y, 20, 80)), [0, 0, .5, 1, 1, .5, 0]);
  assert.equal(progress(40, 40, 40), 1);
});

test("cards open independently and finish before the reading line", () => {
  for (const height of [320, 640, 900, 1350]) {
    assert.equal(scan(height, height), 0);
    assert.equal(scan(height / 2, height), 1);
    const entering = scan(0.86 * height, height);
    assert.ok(entering > 0 && entering < 1);
    assert.ok(entering > scan(0.92 * height, height));
    assert.equal(scan(height * 1.3, height), 0);
  }
});

test("the portrait, banner and contact entrances stagger by distance and reverse exactly", () => {
  for (const h of [320, 844, 1080]) {
    const position = (fraction, delay = 0) => entrance(fraction * h, h, 0, delay);
    assert.equal(position(1), 0);
    assert.equal(position(.45, .08), 1);
    assert.ok(position(.77) > position(.77, .08));
    assert.ok(position(.77, .08) > 0);
    const forward = [1, .88, .71, .63, .45].map(t => position(t));
    assert.deepEqual([.45, .63, .71, .88, 1].map(t => position(t)), forward.reverse());
    // The last social link still needs to settle if the page ends early.
    assert.equal(entrance(h * .84, h, h * .84, .08), 1);
  }
});

test("name pixels leave from the bottom, settle on the wave and return exactly", () => {
  assert.equal(transfer(0, 1, 0), 0);
  assert.equal(transfer(.1, 0, 0), 0);
  assert.ok(transfer(.24, 1, .5) > transfer(.24, 0, .5));
  assert.equal(transfer(.65, 0, 1), 1);
  assert.equal(transfer(0, .4, 1), 0);
});

test("all layouts read the same projects in priority order", () => {
  assert.deepEqual(projects.map(project => project.title), [
    "Harvora — Co-Founder & CTO", "FactorLab", "Monad", "Upscale Otago",
    "CampusGuard - Hackathon Winner", "Portfolio Website",
  ]);
});

test("chapter lettering forms before arrival and exits as the first card comes in", () => {
  assert.equal(chapterFrame(-1).visibility, 0);
  for (const t of [-.18, 0, .09]) {
    assert.equal(chapterFrame(t).visibility, 1);
    assert.equal(chapterFrame(t).assembled, 1);
  }
  assert.equal(chapterFrame(.58).visibility, 0);
  assert.ok(chapterFrame(-.6).scale < chapterFrame(0).scale);
  assert.ok(chapterFrame(.3).scale > chapterFrame(0).scale);
});

test("a continuous camera moves forward through both titles and reverses on the same route", () => {
  const route = [1.8, 7.6];
  for (let i = 0; i < 1150; i++) {
    const t = i / 100;
    const a = flight(t, route);
    const b = flight(t + .01, route);
    assert.ok(b.distance > a.distance);
    assert.ok(Math.abs(b.horizon - a.horizon) < .02);
    assert.ok(Math.abs(b.vanishing - a.vanishing) < .02);
    assert.deepEqual(flight(t, route), a);
  }
  assert.equal(flight(0, route).reveal, 0);
  assert.equal(flight(1, route).reveal, 1);
  for (const stop of route) assert.equal(flight(stop, route).chapter, 1);
});

test("project logos travel from the vanishing point to their exact resting positions", () => {
  for (const height of [320, 720, 1024]) {
    const entering = projection(125, height * 1.1, height, 230, 280);
    assert.equal(125 + entering.x, 230);
    assert.equal(height * 1.1 + entering.y, 280);
    assert.equal(entering.opacity, 0);
    const full = projection(125, height * .5, height, 230, 280);
    assert.equal(full.x, 0);
    assert.ok(full.y === 0);
    assert.equal(full.scale, 1);
    assert.equal(full.opacity, 1);
  }
});

test("credits reach full size in the sky and leave enough room to read tall entries", () => {
  for (const height of [320, 640, 844, 1040]) {
    const center = creditFrame(height * .37, 130, height);
    assert.equal(center.opacity, 1);
    assert.equal(center.scale, 1);
    assert.equal(creditFrame(-180, 130, height).opacity, 0);
    assert.equal(creditFrame(height + 180, 130, height).opacity, 0);
    assert.ok(creditFrame(.69 * height, 105, height).scale < 1);
    assert.ok(creditFrame(.62 * height, 280, height).opacity >= creditFrame(.62 * height, 90, height).opacity);
  }
});

test("long mobile credits clear the banner shortcut before they light up", () => {
  for (const [height, text, clearance] of [[568, 211, 72], [667, 202, 74], [844, 180, 94]]) {
    const touching = height - clearance - text / 2;
    assert.equal(creditFrame(touching, text, height, clearance).opacity, 0);
    assert.equal(creditFrame(height * .37, text, height, clearance).opacity, 1);
  }
});

test("CampusGuard has native transparency and needs no colour filter", async () => {
  const campus = projects.find(project => project.title.startsWith("CampusGuard"));
  assert.equal(campus.imageBg, undefined);
  const file = readFileSync(new URL("../public" + campus.image, import.meta.url));
  const {data, info} = await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const {width, height} = info;
  const alpha = (x, y) => data[(y * width + x) * 4 + 3];
  for (const x of [0, width - 1]) {
    for (const y of [0, height - 1]) assert.equal(alpha(x, y), 0);
  }
  assert.ok(alpha(Math.floor(width / 2), Math.floor(height / 2)) > 240);
});

test("the other five logo mattes are transparent while the artwork stays opaque", () => {
  const samples = { 2: "#2fc673", 3: "#ffffff", 4: "#ffffff", 5: "#025c39", 6: "#bc924e" };
  for (const { id, imageBg } of projects) {
    if (id === 1) continue;
    const [r, g, b, a] = logoAlpha(imageBg);
    const alpha = hex => {
      const [red, green, blue] = hex.slice(1).match(/../g).map(x => parseInt(x, 16));
      return Math.max(0, Math.min(1, (red * r + green * g + blue * b) / 255 + a));
    };
    assert.equal(alpha(imageBg), 0);
    assert.equal(alpha(samples[id]), 1);
  }
});

test("cached contour calculations preserve the original mountain geometry", async () => {
  const { elevation, terrainGrid } = await import("../lib/relief.ts");
  const columns = 180;
  const grid = terrainGrid(columns);
  for (const [time, dx, dz] of [[0, 0, 0], [7.64, -.005, .125], [88, .004, .21]]) {
    grid.prepare(time, dx);
    for (let row = 0; row <= 80; row += 4) {
      const depth = row / 80 + dz;
      const heights = grid.sample(depth);
      for (let column = 0; column <= columns; column++) {
        const expected = elevation(column / columns + dx, depth, time);
        assert.ok(Math.abs(heights[column] - expected) < 1e-7);
      }
    }
  }
});

test("cached river banks preserve the original nonuniform contour samples", async () => {
  const { elevation, terrainGrid } = await import("../lib/relief.ts");
  const lateral = Float32Array.from({ length: 212 }, (_, i) => .0025 * i + .00034 * i * i);
  for (const side of [-1, 1]) {
    const positions = Float64Array.from(lateral, x => x * .22);
    const grid = terrainGrid(positions.length - 1, positions);
    grid.prepare(side, side * .36);
    for (const index of [1, 71, 216, 753, 1200]) {
      const depth = index * .037 * .125;
      const heights = grid.sample(depth);
      positions.forEach((u, i) => {
        assert.equal(Math.fround(heights[i]), Math.fround(elevation(u + side * .36, depth, side)));
      });
    }
  }
});

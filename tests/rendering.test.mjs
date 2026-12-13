import assert from "node:assert/strict";
import { test } from "node:test";
import { buildSync } from "esbuild";
import { runInNewContext } from "node:vm";

// Exercise the production drawing code with a recording canvas.
function load(entry, globals = {}) {
  const { outputFiles } = buildSync({
    entryPoints: [entry], bundle: true, write: false, format: "iife", globalName: "api",
  });
  return runInNewContext(outputFiles[0].text + "\napi", globals);
}

test("each river bank shares its open contour between fill and stroke", () => {
  const { makeValley } = load("lib/valley.ts");
  for (const [width, height] of [[390, 844], [844, 390], [1440, 900]]) {
    let start, end, count, points, filled;
    const canvas = {
      beginPath() { points = 0; filled = false; },
      moveTo(x, y) { start = [x, y]; },
      lineTo(x, y) { points++; end = [x, y]; },
      fill() {
        assert.ok(points > 1);
        assert.equal(start[1], end[1]);
        assert.ok(end[0] < 0 || end[0] > width);
        filled = true;
      },
      stroke() { assert.ok(filled); count++; },
      fillRect() {},
    };
    const valley = makeValley(canvas, width, height);
    for (const position of [0.28, 0.5, 0.72]) {
      count = 0;
      valley.land(width * position, height * .63, 8.1, .95, .04);
      assert.ok(count > 380);
    }
  }
});

test("an animation channel only writes changed values, including a return to zero", () => {
  const { styleWriter } = load("lib/page-effects.ts");
  const updates = [];
  const set = styleWriter({ style: { setProperty: (...args) => updates.push(args) } });
  for (const t of [0, 0, 0, 0.5, 1, 1, 1, 0]) {
    set("--open", t);
    set("--approach", "none");
  }
  assert.deepEqual(updates, [
    ["--open", "0.0000"], ["--approach", "none"], ["--open", "0.5000"],
    ["--open", "1.0000"], ["--open", "0.0000"],
  ]);
});

test("a height-only resize preserves chapter and name positions in document pixels", () => {
  const { fitHeight } = load("lib/field.ts");
  const initial = { h: 740, w: 390, end: 11, pixels: [{ top: 127 }], stops: [1.34, 6.12] };
  const taller = fitHeight(initial, 844);
  assert.equal(taller.pixels, initial.pixels);
  assert.equal(taller.h, 844);
  assert.equal(taller.w, initial.w);
  assert.equal(fitHeight(initial, 740), initial);
  initial.stops.forEach((y, i) => assert.ok(Math.abs(taller.stops[i] * 844 - y * 740) < 1e-8));
  assert.ok(Math.abs((taller.end + 1) * 844 - (initial.end + 1) * 740) < 1e-8);
});

test("a busy renderer sends only the latest scroll and keeps any pending resize", () => {
  const sent = [];
  const worker = { postMessage: message => sent.push(message) };
  const { renderer } = load("lib/renderer.ts", {
    Blob, URL,
    Worker: class {
      constructor() { return worker; }
    },
  });
  const ctx = new Proxy({}, { get: () => () => ({ addColorStop() {} }) });
  const canvas = {
    getContext: () => ctx,
    transferControlToOffscreen: () => ({}),
    cloneNode() { return this; },
  };
  const initial = { w: 390, h: 740, dpr: 2, titles: [], pixels: [], stops: [], end: 8 };
  const frame = { scroll: 0, mouseX: 0, mouseY: 0, time: 0 };
  const paint = renderer(canvas, "worker");
  paint(initial, frame, false);
  const expanded = { ...initial, h: 844 };
  paint(expanded, { ...frame, scroll: 45 }, false);
  paint(expanded, { ...frame, scroll: 160 }, false);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].layout, initial);
  worker.onmessage();
  assert.equal(sent[1].layout, undefined);
  assert.equal(sent[1].height, 844);
  assert.equal(sent[1].frame.scroll, 160);

  paint(initial, frame, false);
  const rotated = { ...initial, w: 844, h: 390, pixels: [] };
  paint(rotated, frame, false);
  paint(rotated, { ...frame, scroll: 90 }, false);
  worker.onmessage();
  assert.equal(sent.length, 3);
  assert.equal(sent[2].height, undefined);
  assert.equal(sent[2].layout, rotated);
  assert.equal(sent[2].frame.scroll, 90);
});

test("chapter letters retain their geometry while the toolbar moves", () => {
  const { makeChapter } = load("lib/chapters.ts");
  const first = makeChapter("EXPERIENCE", 7, 390, 740);
  const taller = makeChapter("EXPERIENCE", 6.2, 390, 844);
  assert.equal(first.blocks, taller.blocks);
  assert.equal(taller.top, 6.2);
  assert.notEqual(first.blocks, makeChapter("PROJECTS", 2, 390, 844).blocks);
});

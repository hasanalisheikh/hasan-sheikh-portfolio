/** Sample from document position, so native anchors, touch and reverse scrolling
 * all land on the same frame. */
export function progress(value: number, start: number, end: number) {
  if (start === end) return Number(value >= end);
  const t = Math.min(1, Math.max(0, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

export function scan(top: number, height: number) {
  return progress(top / height, 1, .63);
}

/** Delay is a fraction of a screen of travel. Close to the footer, shorten
 * the approach so even the last link reaches its resting pose. */
export function entrance(top: number, height: number, finalTop: number, delay = 0) {
  const finish = Math.max(.56 - delay, finalTop / height + .03);
  return progress(top / height, Math.max(1 - delay, finish + .08), finish);
}

/** A short cascade up the name with a repeatable stagger within each row. */
export function transfer(scrollFraction: number, row: number, stagger: number) {
  const start = .035 + (1 - row) * .12 + stagger * .06;
  return progress(scrollFraction, start, start + .415);
}

/** One screen of travel is one unit. All cues use the same camera position. */
export function chapterFrame(t: number) {
  const approach = progress(t, -.92, -.19);
  const exit = progress(t, .1, .53);
  return {
    assembled: approach * (1 - exit),
    visibility: progress(t, -.91, -.56) * (1 - progress(t, .25, .51)),
    scale: .28 + .72 * approach + exit * 1.4,
    exit,
  };
}

export function flight(t: number, stops: number[]) {
  const reveal = progress(t, 0, .76);
  let chapter = 0;
  for (const stop of stops) {
    const distance = t - stop;
    chapter = Math.max(chapter, progress(distance, -.88, -.11) * (1 - progress(distance, .12, .8)));
  }
  const cruise = reveal * (1 - chapter);
  return {
    distance: t * 1.65,
    reveal,
    chapter,
    horizon: .665 + cruise * (.08 + .08 * Math.sin(t * 2.8)) - .085 * chapter,
    vanishing: .5 + .215 * Math.sin(t * 2.46 - 1.5) * cruise,
  };
}

/** Bring the mark forward from the sun, ending exactly at its layout box. */
export function projection(x: number, y: number, height: number, sunX: number, sunY: number) {
  const approach = progress(y / height, 1.09, .53);
  const distance = (1 - approach) ** 2;
  return {
    x: (sunX - x) * distance,
    y: (sunY - y) * distance,
    scale: 1 - .96 * distance,
    opacity: progress(approach, .05, .84),
  };
}

/** A credit grows out of the river and passes through the reading area.
 * Allow the whole text block to pass before fading a longer description. */
export function creditFrame(center: number, textHeight: number, height: number, clearance = 0) {
  const y = center / height;
  const extra = Math.min(.22, Math.max(0, textHeight / height - .12) / 2);
  // Wait until the last line clears the sticky arrow. On exceptionally
  // tall blocks, let the first lines become readable as they scroll in.
  const clear = (height - clearance - textHeight / 2) / height;
  const start = clearance ? Math.min(.77 + extra, Math.max(.6, clear)) : .77 + extra;
  const enter = progress(y, start, Math.min(.45 + extra, start - .2));
  const leave = progress(y, .25 - extra, -.055 - extra);
  return {
    opacity: enter * (1 - leave),
    scale: .78 + .22 * enter + .05 * leave,
  };
}

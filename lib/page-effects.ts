import { cameraAt, fitHeight, measureField, type Layout } from "./field";
import { renderer } from "./renderer";
import { creditFrame, entrance, progress, projection, scan } from "./motion";

// Transforms must never move their own scroll triggers on resize or font load.
function layoutTop(el: HTMLElement) {
  let y = 0;
  for (let node: HTMLElement | null = el; node; node = node.offsetParent as HTMLElement | null) {
    y += node.offsetTop;
  }
  return y;
}

// Most scroll channels sit at 0 or 1. Skip both formatting and DOM writes
// until the animation actually changes, including when scrolling backwards.
export function styleWriter(el: HTMLElement) {
  const values: Record<string, string | number> = Object.create(null);
  return (key: string, value: string | number) => {
    if (values[key] === value) return;
    values[key] = value;
    el.style.setProperty(key, typeof value === "number" ? value.toFixed(4) : value);
  };
}

export function startEffects(source: string) {
  const field = document.querySelector<HTMLCanvasElement>("canvas.field")!;
  const layer = field.parentElement!;
  if (!field.getContext("2d", { alpha: false })) return;
  const paint = renderer(field, source);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const name = document.querySelector<SVGSVGElement>("#hero-lettering")!;
  const down = document.querySelector<HTMLElement>(".down")!;
  const setDown = styleWriter(down);
  const skips = [...document.querySelectorAll<HTMLElement>(".section-skip")].map(el => ({
    el, set: styleWriter(el), bottom: 0,
  }));
  const reveals = [...document.querySelectorAll<HTMLElement>("[data-reveal]")];
  const writers = reveals.map(styleWriter);
  const entrances = [...document.querySelectorAll<HTMLElement>("[data-enter]")].map(el => ({
    el, set: styleWriter(el), y: 0, delay: Number(el.dataset.enter),
  }));
  const setPhoto = styleWriter(document.querySelector<HTMLElement>(".about-portrait")!);
  const top = (el: Element) => el.getBoundingClientRect().top + window.scrollY;

  let layout: Layout;
  let frame = 0;
  let lastDraw = -Infinity;
  let lastScroll = -1;
  let movingUntil = 0;
  const started = performance.now();
  let height = 0;
  let targetX = 0;
  let targetY = 0;
  let mouseX = 0;
  let mouseY = 0;
  let dirty = true;
  let viewportDirty = true;
  let bodyHeight = 0;
  let projectsTop = 0;
  let aboutTop = 0;
  let revealTops: number[] = [];
  let end = 0;
  let creditClearance = 0;
  let projectCopy: ({ top: number; height: number } | undefined)[] = [];
  let credits: ({ center: number; textHeight: number } | undefined)[] = [];
  let artworks: ({ x: number; y: number } | undefined)[] = [];

  function measure() {
    document.documentElement.classList.toggle("motion", !reduce.matches);
    bodyHeight = document.body.offsetHeight;
    height = window.innerHeight;
    layout = measureField({
      w: layer.clientWidth, h: layer.clientHeight, dpr: window.devicePixelRatio,
    }, name);
    projectsTop = top(document.getElementById("projects")!);
    aboutTop = top(document.getElementById("about")!);
    end = document.documentElement.scrollHeight - height;
    for (const item of entrances) item.y = layoutTop(item.el);
    // All triggers are stable wrappers, independent of the effects inside them.
    revealTops = reveals.map(el => {
      const text = el.querySelector<HTMLElement>(".project-card-body");
      return top(el.parentElement!) + (text?.offsetTop ?? 0);
    });
    const mobile = window.matchMedia("(max-width: 799px)").matches;
    for (const skip of skips) {
      skip.bottom = skip.el.parentElement!.getBoundingClientRect().bottom + window.scrollY;
    }
    const arrow = skips[0]?.el;
    const skipStyle = arrow && mobile && !reduce.matches ? getComputedStyle(arrow) : null;
    const clearance = skipStyle ? arrow.offsetHeight + parseFloat(skipStyle.bottom) : 0;
    creditClearance = skipStyle?.justifySelf === "center" ? clearance : 0;
    projectCopy = reveals.map(el => {
      const copy = clearance && el.querySelector<HTMLElement>(".project-copy");
      if (copy) return { top: layoutTop(copy) + clearance, height: copy.offsetHeight };
    });
    credits = reveals.map(el => {
      const row = el.parentElement!;
      if (!mobile || !row.classList.contains("entry")) return;
      return { center: top(row) + row.offsetHeight / 2, textHeight: el.offsetHeight };
    });
    artworks = reveals.map(el => {
      const art = el.querySelector<HTMLElement>(".project-art");
      if (!art) return;
      const rect = art.getBoundingClientRect();
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 + window.scrollY };
    });
    dirty = false;
  }

  function update(scroll: number, focus?: { x: number; y: number }) {
    const still = reduce.matches;
    const opacity = !still && scroll > height * .035 ? "0" : "1";
    if (name.style.opacity !== opacity) name.style.opacity = opacity;
    const cue = still ? 1 : 1 - progress(scroll, 0, height * .18);
    setDown("--cue", String(cue));
    const events = cue > 0 ? "" : "none";
    if (down.style.pointerEvents !== events) down.style.pointerEvents = events;
    for (const { el, set, bottom } of skips) {
      const light = still ? 1 : progress((bottom - scroll) / height, .43, .8);
      set("--cue", light);
      const events = light > 0 ? "" : "none";
      if (el.style.pointerEvents !== events) el.style.pointerEvents = events;
    }
    for (const { set, y, delay } of entrances) {
      const p = still ? 1 : entrance(y - scroll, height, y - end, delay);
      set("--enter", p);
    }
    reveals.forEach((el, i) => {
      const set = writers[i];
      const offset = revealTops[i] - scroll;
      const p = still ? 1 : el.classList.contains("label")
        ? progress(offset / height, .7, .43)
        : scan(offset, height);
      const art = artworks[i];
      set("--open", p);
      const copy = projectCopy[i];
      if (copy) {
        // Fade just the incoming lines behind the fixed tap target. Leave
        // the logo flight and the soft shadow outside the text untouched.
        const edge = height - (copy.top - scroll);
        set("--copy-edge", edge > copy.height + 64 ? "" : `${Math.max(0, edge)}px`);
      }
      const credit = credits[i];
      if (credit) {
        const frame = still ? { opacity: 1, scale: 1 }
          : creditFrame(credit.center - scroll, credit.textHeight, height, creditClearance);
        set("--light", frame.opacity);
        set("--depth", frame.scale);
      }
      if (art) {
        const pose = !still && focus && projection(art.x, art.y - scroll, height, focus.x, focus.y);
        set("--art", pose ? pose.opacity : "1");
        set("--approach", pose && pose.opacity > 0 && pose.scale < 1
          ? `translate(${pose.x}px,${pose.y}px) scale(${pose.scale})` : "none");
      }
    });
    const photoPan = still ? 0 : progress(scroll, aboutTop - height, projectsTop) - .5;
    setPhoto("--parallax", `${photoPan * 10}%`);
  }

  function render(now: number) {
    frame = 0;
    let resized = false;
    if (viewportDirty) {
      const w = layer.clientWidth;
      const h = layer.clientHeight;
      // ResizeObserver restarts drawing when a hidden preview becomes visible.
      if (!w || !h) return;
      viewportDirty = false;
      if (dirty || layout.w !== w || layout.dpr !== window.devicePixelRatio ||
          bodyHeight !== document.body.offsetHeight) {
        measure();
        resized = true;
      } else if (layout.h !== h || height !== window.innerHeight) {
        height = window.innerHeight;
        end = document.documentElement.scrollHeight - height;
        layout = fitHeight(layout, h);
        resized = true;
      }
    }
    const scroll = Math.max(0, window.scrollY);
    const changed = scroll !== lastScroll || resized;
    const still = reduce.matches;
    // Touch momentum can deliver identical offsets on adjacent refreshes.
    // Keep the landscape moving through those gaps before returning to idle.
    if (!still && scroll !== lastScroll && lastScroll >= 0) movingUntil = now + 100;
    if (changed || now < movingUntil || now - lastDraw >= 1000 / 30 - 1) {
      mouseX += (targetX - mouseX) * .085;
      mouseY += (targetY - mouseY) * .085;
      const sample = {
        scroll: still ? 0 : scroll,
        time: still ? 0 : now - started,
        mouseX: still ? 0 : mouseX,
        mouseY: still ? 0 : mouseY,
      };
      if (changed) update(scroll, cameraAt(layout, sample));
      paint(layout, sample, still);
      lastDraw = now;
    }
    lastScroll = scroll;
    if (!still) frame = requestAnimationFrame(render);
  }

  function viewportResize() {
    viewportDirty = true;
    if (!frame) frame = requestAnimationFrame(render);
  }
  function resize() {
    dirty = true;
    viewportResize();
  }
  function pointer(event: PointerEvent) {
    if (event.pointerType !== "mouse") return;
    targetX = event.clientX / window.innerWidth - .5;
    targetY = event.clientY / height - .5;
  }
  // Prepare the next set of moving layers just before it enters view.
  // Release the previous set so long pages don't keep every blur in GPU memory.
  if ("IntersectionObserver" in window) {
    const nearby = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        target.classList.toggle("nearby", isIntersecting);
      }
    }, { rootMargin: "220px 0px" });
    const moving = "[data-enter], .project-card-body, .project-card-media, .entry > div, .about-portrait";
    for (const el of document.querySelectorAll(moving)) nearby.observe(el);
  }
  const observer = new ResizeObserver(viewportResize);
  observer.observe(document.body);
  observer.observe(layer);
  document.fonts.addEventListener("loadingdone", resize);
  window.addEventListener("resize", viewportResize);
  window.addEventListener("pointermove", pointer, { passive: true });
  reduce.addEventListener("change", resize);
  render(started);
}

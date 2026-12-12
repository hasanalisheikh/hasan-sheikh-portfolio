"use client";

import { useEffect, useRef } from "react";
import { createField } from "@/lib/field";
import { creditFrame, entrance, progress, projection, scan } from "@/lib/motion";

// Transforms must never move their own scroll triggers on resize or font load.
function layoutTop(el: HTMLElement) {
  let y = 0;
  for (let node: HTMLElement | null = el; node; node = node.offsetParent as HTMLElement | null) {
    y += node.offsetTop;
  }
  return y;
}

export function PageEffects() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const field = canvas.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const name = document.querySelector<SVGSVGElement>("#hero-lettering")!;
    const down = document.querySelector<HTMLElement>(".down")!;
    const skips = [...document.querySelectorAll<HTMLElement>(".section-skip")].map(el => ({ el, bottom: 0 }));
    let reveals: HTMLElement[] = [];
    const photo = document.querySelector<HTMLElement>(".about-portrait")!;
    const top = (el: Element) => el.getBoundingClientRect().top + window.scrollY;

    let draw: ReturnType<typeof createField>;
    let frame = 0;
    let lastDraw = -Infinity;
    let lastScroll = -1;
    const started = performance.now();
    let height = 0;
    let targetX = 0;
    let targetY = 0;
    let mouseX = 0;
    let mouseY = 0;
    let dirty = true;
    let projectsTop = 0;
    let aboutTop = 0;
    let revealTops: number[] = [];
    let entrances: { el: HTMLElement; y: number; delay: number }[] = [];
    let end = 0;
    let creditClearance = 0;
    let projectCopy: ({ top: number; height: number } | undefined)[] = [];
    let credits: ({ center: number; textHeight: number } | undefined)[] = [];
    let artworks: ({ x: number; y: number } | undefined)[] = [];

    function measure() {
      height = window.innerHeight;
      reveals = [...document.querySelectorAll<HTMLElement>("[data-reveal]")];
      draw = createField(field, name);
      projectsTop = top(document.getElementById("projects")!);
      aboutTop = top(document.getElementById("about")!);
      end = document.documentElement.scrollHeight - height;
      entrances = [...document.querySelectorAll<HTMLElement>("[data-enter]")].map(el => ({
        el, y: layoutTop(el), delay: Number(el.dataset.enter),
      }));
      field.classList.toggle("live", !!draw && !reduce.matches);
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
      name.style.opacity = !still && draw && scroll > height * .035 ? "0" : "1";
      const cue = still ? 1 : 1 - progress(scroll, 0, height * .18);
      down.style.setProperty("--cue", String(cue));
      down.style.pointerEvents = cue > 0 ? "" : "none";
      for (const { el, bottom } of skips) {
        const light = still ? 1 : progress((bottom - scroll) / height, .43, .8);
        el.style.setProperty("--cue", light.toFixed(4));
        el.style.pointerEvents = light > 0 ? "" : "none";
      }
      for (const { el, y, delay } of entrances) {
        const p = still ? 1 : entrance(y - scroll, height, y - end, delay);
        el.style.setProperty("--enter", p.toFixed(4));
      }
      reveals.forEach((el, i) => {
        const offset = revealTops[i] - scroll;
        const p = still ? 1 : el.classList.contains("label")
          ? progress(offset / height, .7, .43)
          : scan(offset, height);
        const art = artworks[i];
        el.style.setProperty("--open", p.toFixed(4));
        const copy = projectCopy[i];
        if (copy) {
          // Fade just the incoming lines behind the fixed tap target. Leave
          // the logo flight and the soft shadow outside the text untouched.
          const edge = height - (copy.top - scroll);
          el.style.setProperty("--copy-edge", edge > copy.height + 64 ? "" : `${Math.max(0, edge)}px`);
        }
        const credit = credits[i];
        if (credit) {
          const frame = still ? { opacity: 1, scale: 1 }
            : creditFrame(credit.center - scroll, credit.textHeight, height, creditClearance);
          el.style.setProperty("--light", frame.opacity.toFixed(4));
          el.style.setProperty("--depth", frame.scale.toFixed(4));
        }
        if (art) {
          const pose = !still && focus && projection(art.x, art.y - scroll, height, focus.x, focus.y);
          el.style.setProperty("--art", pose ? pose.opacity.toFixed(4) : "1");
          el.style.setProperty("--approach", pose && pose.opacity > 0 && pose.scale < 1
            ? `translate(${pose.x}px,${pose.y}px) scale(${pose.scale})` : "none");
        }
      });
      const photoPan = still ? 0 : progress(scroll, aboutTop - height, projectsTop) - .5;
      photo.style.setProperty("--parallax", `${photoPan * 10}%`);
    }

    function render(now: number) {
      frame = 0;
      const resized = dirty;
      if (dirty) measure();
      const scroll = Math.max(0, window.scrollY);
      const changed = scroll !== lastScroll || resized;
      const still = reduce.matches;
      if (changed || now - lastDraw >= 1000 / 30 - 1) {
        mouseX += (targetX - mouseX) * .085;
        mouseY += (targetY - mouseY) * .085;
        const focus = draw?.(still ? 0 : scroll, still ? 0 : now - started, still ? 0 : mouseX, still ? 0 : mouseY);
        if (changed) update(scroll, focus);
        lastDraw = now;
      }
      lastScroll = scroll;
      if (!still) frame = requestAnimationFrame(render);
    }

    function resize() {
      dirty = true;
      if (!frame) frame = requestAnimationFrame(render);
    }
    function pointer(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      targetX = event.clientX / window.innerWidth - .5;
      targetY = event.clientY / height - .5;
    }
    const observer = new ResizeObserver(resize);
    observer.observe(document.body);
    document.fonts.addEventListener("loadingdone", resize);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", pointer, { passive: true });
    reduce.addEventListener("change", resize);
    render(performance.now());
    return () => {
      name.style.removeProperty("opacity");
      down.style.removeProperty("--cue");
      down.style.removeProperty("pointer-events");
      for (const { el } of skips) {
        el.style.removeProperty("--cue");
        el.style.removeProperty("pointer-events");
      }
      observer.disconnect();
      document.fonts.removeEventListener("loadingdone", resize);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", pointer);
      reduce.removeEventListener("change", resize);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="field-layer" aria-hidden="true">
      {/* The opening script sets the backing dimensions before hydration. */}
      <canvas className="field" ref={canvas} suppressHydrationWarning />
    </div>
  );
}

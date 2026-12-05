"use client";

import { useEffect } from "react";

/** The Juice page's behaviour: pixel-row reveals, scroll strips, stepped card reveal, eased in-page scrolling. */
export function PageEffects() {
  useEffect(() => {
    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));
    const cleanups: Array<() => void> = [];

    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const rows = (sel: string) => Array.from(document.querySelectorAll<SVGGElement>(`${sel} .px-row`));

    if (!reducedMotion) {
      document.documentElement.classList.add("js-animate");

      // 1. Hero pixel row-by-row reveal: first word (60ms/row), then +120ms, second word (60ms/row)
      const heroFirst = rows("#hero-first");
      const heroSecond = rows("#hero-second");
      heroFirst.forEach((row, idx) => later(() => row.classList.add("is-visible"), idx * 60));
      const secondStart = heroFirst.length * 60 + 120;
      heroSecond.forEach((row, idx) => later(() => row.classList.add("is-visible"), secondStart + idx * 60));

      // 1b. Arcade "attract mode" idle loop on the hero name, once the reveal has finished.
      //     All steps are instant on/off, like the reveal: no fades.
      const heroRows = [...heroFirst, ...heroSecond];
      const heroPixels = Array.from(document.querySelectorAll<SVGRectElement>("#hero-lettering rect"));
      const heroEl = document.getElementById("hero-lettering");
      let heroOnScreen = true;
      const idleActive = () => heroOnScreen && document.visibilityState === "visible";
      const idleIntervals: number[] = [];

      // Twinkle: a random pixel blinks off for a moment.
      const twinkle = () => {
        if (!idleActive() || !heroPixels.length) return;
        const px = heroPixels[Math.floor(Math.random() * heroPixels.length)];
        px.style.opacity = "0";
        window.setTimeout(() => (px.style.opacity = ""), 90 + Math.random() * 140);
      };
      // Scan wipe: a dark scanline steps down both words, one row at a time.
      const scanWipe = () => {
        if (!idleActive()) return;
        heroRows.forEach((row, idx) => {
          window.setTimeout(() => (row.style.opacity = "0"), idx * 45);
          window.setTimeout(() => (row.style.opacity = ""), idx * 45 + 70);
        });
      };
      // Glitch: one row jumps a pixel sideways and snaps back, twice.
      const glitch = () => {
        if (!idleActive() || !heroRows.length) return;
        const row = heroRows[Math.floor(Math.random() * heroRows.length)];
        const shift = (Math.random() < 0.5 ? -1 : 1) * 9.8;
        [0, 160].forEach((t) => {
          window.setTimeout(() => row.setAttribute("transform", `translate(${shift} 0)`), t);
          window.setTimeout(() => row.removeAttribute("transform"), t + 80);
        });
      };

      const idleStart = secondStart + heroSecond.length * 60 + 900;
      later(() => {
        idleIntervals.push(window.setInterval(twinkle, 110));
        idleIntervals.push(window.setInterval(scanWipe, 4200));
        idleIntervals.push(window.setInterval(glitch, 6500));
      }, idleStart);

      if (heroEl && "IntersectionObserver" in window) {
        const heroObserver = new IntersectionObserver((entries) => {
          heroOnScreen = entries.some((e) => e.isIntersecting);
        });
        heroObserver.observe(heroEl);
        cleanups.push(() => heroObserver.disconnect());
      }
      cleanups.push(() => idleIntervals.forEach((id) => window.clearInterval(id)));

      // 2. Scroll-linked horizontal strip slide
      const strips = Array.from(document.querySelectorAll<HTMLElement>(".js-scroll-strip"));
      let ticking = false;
      const updateStrips = () => {
        ticking = false;
        const vh = window.innerHeight || 800;
        for (const el of strips) {
          const rect = el.parentElement!.getBoundingClientRect();
          const progress = Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height)));
          const maxShift = parseFloat(el.getAttribute("data-max-shift") || "") || 200;
          el.style.transform = `translate3d(${(-progress * maxShift).toFixed(1)}px, 0, 0)`;
        }
      };
      const onScroll = () => {
        if (!ticking) {
          window.requestAnimationFrame(updateStrips);
          ticking = true;
        }
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      cleanups.push(() => window.removeEventListener("scroll", onScroll));
      updateStrips();

      // 3. Project cards stepped uncover on scroll
      const cards = Array.from(document.querySelectorAll<HTMLElement>(".js-project-card"));
      if ("IntersectionObserver" in window) {
        const projectsObserver = new IntersectionObserver(
          (entries, obs) => {
            if (entries.some((e) => e.isIntersecting)) {
              cards.forEach((card, idx) => later(() => card.classList.add("is-revealed"), idx * 80));
              obs.disconnect();
            }
          },
          { threshold: 0.15 },
        );
        const projectsSection = document.getElementById("projects");
        if (projectsSection) projectsObserver.observe(projectsSection);
        cleanups.push(() => projectsObserver.disconnect());
      } else {
        cards.forEach((c) => c.classList.add("is-revealed"));
      }
    }

    // 4. In-page links: an eased scroll that stays gentle over long distances.
    //    The browser's native smooth scroll crosses the page in ~1s and jumps
    //    up to ~170px a frame mid-way, which reads as jitter.
    let scrollFrame = 0;
    const stopScroll = () => window.cancelAnimationFrame(scrollFrame);
    const ease = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2; // ease-in-out sine
    const onAnchorClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      const hash = link?.getAttribute("href") ?? "";
      const target = hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
      if (!link || !target) return;
      e.preventDefault();
      stopScroll();
      const startY = window.scrollY;
      const maxY = document.documentElement.scrollHeight - window.innerHeight;
      const endY = Math.min(maxY, Math.max(0, target.getBoundingClientRect().top + startY));
      const distance = endY - startY;
      history.pushState(null, "", hash);
      if (reducedMotion || Math.abs(distance) < 2) {
        window.scrollTo({ top: endY, behavior: "instant" });
        return;
      }
      const duration = Math.min(1400, Math.max(600, 400 + Math.abs(distance) * 0.35));
      const t0 = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - t0) / duration);
        window.scrollTo({ top: startY + distance * ease(t), behavior: "instant" });
        if (t < 1) scrollFrame = window.requestAnimationFrame(step);
      };
      scrollFrame = window.requestAnimationFrame(step);
    };
    document.addEventListener("click", onAnchorClick);
    // Let the user take over mid-scroll with the wheel, a touch or a key.
    const interrupts = ["wheel", "touchstart", "keydown"] as const;
    interrupts.forEach((ev) => window.addEventListener(ev, stopScroll, { passive: true }));
    cleanups.push(() => {
      stopScroll();
      document.removeEventListener("click", onAnchorClick);
      interrupts.forEach((ev) => window.removeEventListener(ev, stopScroll));
    });

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      cleanups.forEach((fn) => fn());
    };
  }, []);

  return null;
}

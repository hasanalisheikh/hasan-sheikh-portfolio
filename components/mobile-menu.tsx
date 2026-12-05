"use client";

import { useEffect, useRef, useState } from "react";
import { personalInfo, socialLinks } from "@/lib/data";

const PAGE_LINKS = [
  { href: "#top", label: "Home" },
  { href: "#about", label: "About" },
  { href: "#projects", label: "Projects" },
  { href: "#contact", label: "Contact" },
];

const OUT_LINKS = [
  { href: personalInfo.resume, label: "Resume" },
  { href: socialLinks.linkedin, label: "LinkedIn" },
  { href: socialLinks.github, label: "GitHub" },
];

// Icons drawn as pixel squares, like the hero lettering.
const PX = 3;
const BARS = ["1111111", "0000000", "0000000", "1111111", "0000000", "0000000", "1111111"];
const CROSS = ["1000001", "0100010", "0010100", "0001000", "0010100", "0100010", "1000001"];

function PixelIcon({ rows }: { rows: string[] }) {
  return (
    <svg width={7 * PX} height={7 * PX} viewBox={`0 0 ${7 * PX} ${7 * PX}`} aria-hidden="true" shapeRendering="crispEdges">
      {rows.flatMap((row, r) =>
        row.split("").map((bit, c) =>
          bit === "1" ? <rect key={`${r}-${c}`} x={c * PX} y={r * PX} width={PX} height={PX} fill="currentColor" /> : null,
        ),
      )}
    </svg>
  );
}

/** Phone-only menu: a pixel hamburger that opens a full-screen list of the page's sections. */
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (open) {
      closeRef.current?.focus();
      const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
      window.addEventListener("keydown", onKey);
      const onResize = () => window.innerWidth > 750 && setOpen(false);
      window.addEventListener("resize", onResize);
      wasOpen.current = true;
      return () => {
        window.removeEventListener("keydown", onKey);
        window.removeEventListener("resize", onResize);
      };
    }
    if (wasOpen.current) toggleRef.current?.focus({ preventScroll: true });
  }, [open]);

  return (
    <>
      <button
        ref={toggleRef}
        type="button"
        className="menu-toggle"
        aria-label="Open menu"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen(true)}
      >
        <PixelIcon rows={BARS} />
      </button>

      <div
        id="mobile-menu"
        className={`mobile-menu${open ? " is-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        hidden={!open}
      >
        <div className="mobile-menu-top">
          <button ref={closeRef} type="button" className="menu-toggle" aria-label="Close menu" onClick={() => setOpen(false)}>
            <PixelIcon rows={CROSS} />
          </button>
        </div>

        <nav aria-label="Menu">
          <ul className="mobile-menu-list">
            {PAGE_LINKS.map((link, i) => (
              <li key={link.href} className="mobile-menu-row" style={{ ["--i" as string]: i }}>
                <a href={link.href} className="mobile-menu-link" onClick={() => setOpen(false)}>
                  <span className="mobile-menu-index">{String(i + 1).padStart(2, "0")}</span>
                  <span className="title-bold">{link.label}</span>
                </a>
              </li>
            ))}
          </ul>
          <ul className="mobile-menu-out" style={{ ["--i" as string]: PAGE_LINKS.length }}>
            {OUT_LINKS.map((link) => (
              <li key={link.label}>
                <a href={link.href} target="_blank" rel="noopener noreferrer" className="nav-link">
                  ↗ {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </>
  );
}

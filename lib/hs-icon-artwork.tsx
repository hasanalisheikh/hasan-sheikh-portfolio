import { GLYPHS } from "@/components/pixel-word";

// Site icon in the Juice design's system: white 5x7 pixel lettering ("HS") on black,
// the same glyphs as the hero's HASAN SHEIKH. Square pixels so it stays legible at 16px.
const LETTERS = ["H", "S"];
const COLS = LETTERS.length * 5 + (LETTERS.length - 1); // one empty column between letters
const ROWS = 7;
const CANVAS = 1024;
const PX = 76;
const LEFT = (CANVAS - COLS * PX) / 2;
const TOP = (CANVAS - ROWS * PX) / 2;

export function HSIconArtwork() {
  const pixels: { x: number; y: number }[] = [];
  LETTERS.forEach((ch, i) => {
    GLYPHS[ch].forEach((row, r) => {
      row.split("").forEach((bit, c) => {
        if (bit === "1") pixels.push({ x: LEFT + (i * 6 + c) * PX, y: TOP + r * PX });
      });
    });
  });

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#000000" }}>
      {pixels.map((p) => (
        <div
          key={`${p.x}-${p.y}`}
          style={{ position: "absolute", left: p.x, top: p.y, width: PX, height: PX, background: "#ffffff" }}
        />
      ))}
    </div>
  );
}

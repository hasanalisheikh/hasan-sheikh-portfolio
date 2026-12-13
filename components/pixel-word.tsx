import { pixelRows } from "@/lib/glyphs";

export function PixelWord({ word, y, id }: { word: string; y: number; id?: string }) {
  return (
    <g id={id} data-word={word} data-top={y}>
      {pixelRows(word, y).map((row, index) => (
        <path
          className="px-row"
          key={index}
          d={row.map(p => `M${p.x} ${p.y}h${p.width}v${p.height}h-${p.width}z`).join("")}
        />
      ))}
    </g>
  );
}

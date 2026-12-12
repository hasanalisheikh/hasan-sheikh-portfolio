// 5x7 crisp pixel font, from the Juice design.
export const GLYPHS: Record<string, string[]> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  C: ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["00100", "00100", "00100", "00100", "00100", "00100", "00100"],
  J: ["00111", "00010", "00010", "00010", "00010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
};

// 5 cols * 9.8px = 49px per letter; 42px gap between letters; 511px wide viewBox.
const PX_W = 9.8;
const PX_H = 6;
const LETTER_GAP = 42;
const VIEW_W = 511;

const round = (n: number) => Math.round(n * 100) / 100;

/** One word of pixel lettering as 7 row groups, centred in the 511px viewBox. */
export function PixelWord({ word, y, id }: { word: string; y: number; id?: string }) {
  const letters = word.split("").filter((ch) => GLYPHS[ch]);
  const width = letters.length * 5 * PX_W + (letters.length - 1) * LETTER_GAP;
  const startX = (VIEW_W - width) / 2;

  return (
    <g id={id}>
      {Array.from({ length: 7 }, (_, r) => (
        <g key={r} className="px-row">
          {letters.flatMap((ch, i) => {
            const left = startX + i * (5 * PX_W + LETTER_GAP);
            return GLYPHS[ch][r]
              .split("")
              .map((bit, c) =>
                bit === "1" ? (
                  <rect
                    key={`${i}-${c}`}
                    x={round(left + c * PX_W)}
                    y={round(y + r * PX_H)}
                    width={PX_W}
                    height={PX_H}
                  />
                ) : null,
              );
          })}
        </g>
      ))}
    </g>
  );
}

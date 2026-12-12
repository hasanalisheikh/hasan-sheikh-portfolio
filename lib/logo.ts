/** Last row of an sRGB colour matrix. It maps the tile's flat background
 * to zero alpha and keeps the mark opaque, with a ramp for edge pixels. */
export function logoAlpha(background: string) {
  const rgb = [1, 3, 5].map(start => parseInt(background.slice(start, start + 2), 16));
  const weights = [.2126, .7152, .0722];
  const matte = weights.reduce((value, w, i) => value + w * rgb[i], 0);
  const light = matte > 128;
  const cutoff = matte + (light ? -6 : 5);
  const ramp = light ? -10 : matte > 5 ? 54 : 30;
  return [...weights.map(w => 255 * w / ramp), -cutoff / ramp, 0];
}

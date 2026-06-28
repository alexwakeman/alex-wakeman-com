// Canvas colours — kept in sync with the CSS variables in index.css and the
// Tailwind theme so the tree and the DOM share one palette.
export const palette = {
  bark: '#4A3728',
  barkLight: '#6B4F3A',
  canopyDeep: '#2F5D3A',
  canopyMid: '#4C8B5B',
  canopyLight: '#8FBF7F',
  canopyPale: '#C9E4B8',
  bloom: '#D9A441',
  parchment: '#F5F1E6',
} as const;

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

/** Linear interpolation between two hex colours; t clamped to [0, 1]. */
export function mixHex(a: string, b: string, t: number): string {
  const u = t < 0 ? 0 : t > 1 ? 1 : t;
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const r = Math.round(ca[0] + (cb[0] - ca[0]) * u);
  const g = Math.round(ca[1] + (cb[1] - ca[1]) * u);
  const bl = Math.round(ca[2] + (cb[2] - ca[2]) * u);
  return `rgb(${r}, ${g}, ${bl})`;
}

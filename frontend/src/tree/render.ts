// Rendering only — holds no growth logic. Draws the skeleton at growth
// progress `t` (0..1), revealing branches in birth order with the frontier
// segment unfurling, then fading foliage in over the final stretch.

import { mixHex, palette } from './palette';
import type { TreeSkeleton } from './types';

const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
const smoothstep = (v: number): number => v * v * (3 - 2 * v);
const frac = (v: number): number => v - Math.floor(v);

export function drawTree(
  ctx: CanvasRenderingContext2D,
  sk: TreeSkeleton,
  t: number,
  timeMs: number,
  alpha = 1,
): void {
  const reveal = t * (sk.maxOrder + 0.5);
  const nodes = sk.nodes;

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Branches.
  for (let i = 1; i < nodes.length; i++) {
    const n = nodes[i];
    if (n.parent < 0) continue;

    let seg: number;
    if (n.order <= reveal) {
      seg = 1;
    } else if (n.order - 1 < reveal) {
      seg = reveal - (n.order - 1); // frontier: unfurl from parent toward child
    } else {
      continue; // not yet grown
    }

    const p = nodes[n.parent].pos;
    const ex = p.x + (n.pos.x - p.x) * seg;
    const ey = p.y + (n.pos.y - p.y) * seg;

    const depthT = smoothstep(clamp01(n.depth / sk.maxDepth));
    ctx.strokeStyle = mixHex(palette.bark, palette.canopyMid, depthT);
    ctx.globalAlpha = alpha;
    ctx.lineWidth = Math.max(0.6, n.thickness);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(ex, ey);
    ctx.stroke();
  }

  // Foliage fades/scales in over the final ~45% of growth.
  const leafT = clamp01((t - 0.55) / 0.45);
  if (leafT > 0) {
    for (let k = 0; k < sk.leafAnchors.length; k++) {
      const idx = sk.leafAnchors[k];
      const n = nodes[idx];
      if (n.order > reveal) continue;

      const r1 = frac(Math.sin(idx * 12.9898) * 43758.5453);
      const r2 = frac(Math.sin(idx * 78.233) * 12543.227);
      const grow = clamp01(leafT * 1.35 - r1 * 0.35);
      if (grow <= 0) continue;

      const radius = (3 + r2 * 4) * grow;
      const sway = Math.sin(timeMs * 0.0012 + idx) * 1.6 * leafT;
      const lx = n.pos.x + sway;
      const ly = n.pos.y + Math.cos(timeMs * 0.001 + idx) * 0.8 * leafT;

      let col: string = palette.canopyMid;
      if (r1 > 0.86) col = palette.bloom;
      else if (r1 > 0.6) col = palette.canopyLight;
      else if (r1 > 0.34) col = palette.canopyPale;

      ctx.globalAlpha = alpha * (0.5 + 0.4 * grow);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(lx, ly, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.globalAlpha = 1;
}

// Space-colonization tree growth (Runions et al.).
//
// Branches grow toward scattered "attractor" points in an upward crown,
// competing for them, which yields organic, non-repeating trees. A short
// straight trunk is seeded first so the animation starts as a thin sapling
// before the crown unfurls. The output is a static skeleton; the reveal over
// time is handled by the renderer.

import { mulberry32 } from './rng';
import type { BranchNode, GrowthConfig, TreeSkeleton, Vec2 } from './types';

const clamp = (v: number, a: number, b: number): number => (v < a ? a : v > b ? b : v);
const sub = (a: Vec2, b: Vec2): Vec2 => ({ x: a.x - b.x, y: a.y - b.y });
const dist = (a: Vec2, b: Vec2): number => Math.hypot(a.x - b.x, a.y - b.y);
const norm = (v: Vec2): Vec2 => {
  const m = Math.hypot(v.x, v.y) || 1;
  return { x: v.x / m, y: v.y / m };
};

export function growTree({ width, height, seed }: GrowthConfig): TreeSkeleton {
  const rng = mulberry32(seed);
  const minDim = Math.min(width, height);

  const D = clamp(minDim * 0.02, 5, 12); // segment length
  const attractionDist = Math.max(D * 16, minDim * 0.45);
  const killDist = D * 2.0;
  const attractorCount = Math.round(clamp((width * height) / 1500, 160, 360));
  const maxNodes = 1300;
  const maxIterations = 260;
  const upBias = 0.32;
  const jitter = 0.34;

  const baseX = width / 2;
  const baseY = height * 0.985;
  const trunkTopY = height * 0.7;

  const nodes: BranchNode[] = [
    { pos: { x: baseX, y: baseY }, parent: -1, order: 0, thickness: 0, depth: 0, isLeaf: false },
  ];

  // Seed a short, slightly wandering trunk (the "sapling" start state).
  let lastIdx = 0;
  let order = 0;
  const trunkSegments = Math.max(2, Math.round((baseY - trunkTopY) / D));
  for (let i = 1; i <= trunkSegments; i++) {
    order++;
    const y = baseY - (baseY - trunkTopY) * (i / trunkSegments);
    const wander = (rng() - 0.5) * D * 0.4;
    nodes.push({
      pos: { x: baseX + wander, y },
      parent: lastIdx,
      order,
      thickness: 0,
      depth: i,
      isLeaf: false,
    });
    lastIdx = nodes.length - 1;
  }

  // Scatter attractors inside an upward crown ellipse (rejection sampling).
  const crown = { cx: width / 2, cy: height * 0.36, rx: width * 0.34, ry: height * 0.3 };
  const attractors: { pos: Vec2; alive: boolean }[] = [];
  let guard = 0;
  while (attractors.length < attractorCount && guard < attractorCount * 24) {
    guard++;
    const ax = rng() * 2 - 1;
    const ay = rng() * 2 - 1;
    if (ax * ax + ay * ay > 1) continue;
    attractors.push({
      pos: { x: crown.cx + ax * crown.rx, y: crown.cy + ay * crown.ry },
      alive: true,
    });
  }

  // Grow.
  for (let iter = 0; iter < maxIterations; iter++) {
    if (nodes.length >= maxNodes) break;

    const influence = new Map<number, Vec2>();
    let anyAlive = false;
    for (const a of attractors) {
      if (!a.alive) continue;
      anyAlive = true;
      let best = -1;
      let bestD = attractionDist;
      for (let i = 0; i < nodes.length; i++) {
        const d = dist(nodes[i].pos, a.pos);
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      }
      if (best === -1) continue;
      const dir = norm(sub(a.pos, nodes[best].pos));
      const acc = influence.get(best);
      if (acc) {
        acc.x += dir.x;
        acc.y += dir.y;
      } else {
        influence.set(best, { x: dir.x, y: dir.y });
      }
    }
    if (!anyAlive || influence.size === 0) break;

    order++;
    const newNodes: BranchNode[] = [];
    influence.forEach((accDir, idx) => {
      let dir = norm(accDir);
      dir = norm({
        x: dir.x + (rng() - 0.5) * jitter,
        y: dir.y - upBias + (rng() - 0.5) * jitter,
      });
      const parent = nodes[idx];
      newNodes.push({
        pos: { x: parent.pos.x + dir.x * D, y: parent.pos.y + dir.y * D },
        parent: idx,
        order,
        thickness: 0,
        depth: parent.depth + 1,
        isLeaf: false,
      });
    });

    for (const n of newNodes) {
      if (nodes.length >= maxNodes) break;
      nodes.push(n);
    }

    // Remove attractors a branch has now reached.
    for (const a of attractors) {
      if (!a.alive) continue;
      for (const n of newNodes) {
        if (dist(a.pos, n.pos) < killDist) {
          a.alive = false;
          break;
        }
      }
    }
  }

  // Thickness via the Da Vinci rule. Children always have a higher index than
  // their parent, so a single reverse pass accumulates child thicknesses.
  const childSq = new Float64Array(nodes.length);
  const hasChild = new Uint8Array(nodes.length);
  const baseLeaf = 1.1;
  for (let i = nodes.length - 1; i >= 0; i--) {
    const n = nodes[i];
    const t = hasChild[i] ? Math.sqrt(childSq[i]) : baseLeaf;
    n.thickness = t;
    n.isLeaf = !hasChild[i] && n.parent !== -1;
    if (n.parent >= 0) {
      childSq[n.parent] += t * t;
      hasChild[n.parent] = 1;
    }
  }

  let maxOrder = 0;
  let maxDepth = 0;
  const leafAnchors: number[] = [];
  for (let i = 0; i < nodes.length; i++) {
    if (nodes[i].order > maxOrder) maxOrder = nodes[i].order;
    if (nodes[i].depth > maxDepth) maxDepth = nodes[i].depth;
    if (nodes[i].isLeaf) leafAnchors.push(i);
  }

  return {
    nodes,
    maxOrder: Math.max(1, maxOrder),
    maxDepth: Math.max(1, maxDepth),
    leafAnchors,
    width,
    height,
  };
}

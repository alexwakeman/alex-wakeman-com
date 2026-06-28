import { useEffect, useRef } from 'react';
import { growTree } from '../tree/growth';
import { drawTree } from '../tree/render';
import type { TreeSkeleton } from '../tree/types';

const GROWTH_MS = 11000;
const HOLD_MS = 2200;
const smoothstep = (v: number): number => v * v * (3 - 2 * v);

/**
 * Autonomous growing-tree canvas. Draws a space-colonization tree that grows
 * from a sapling, holds, then regenerates with a new seed and loops. The
 * growth logic lives in `src/tree`; this component owns the canvas, the rAF
 * loop, DPR/retina scaling, resize handling and cleanup.
 */
export function TreeCanvas({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let skeleton: TreeSkeleton | null = null;
    let cssW = 0;
    let cssH = 0;
    let seed = 1;
    let elapsed = 0;
    let timeAcc = 0;
    let lastTs = 0;
    let raf = 0;

    const nextSeed = (): number => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed;
    };

    const setup = (): void => {
      const rect = wrap.getBoundingClientRect();
      cssW = Math.max(1, Math.floor(rect.width));
      cssH = Math.max(1, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(cssW * dpr);
      canvas.height = Math.floor(cssH * dpr);
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      skeleton = growTree({ width: cssW, height: cssH, seed });
    };

    setup();

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      if (skeleton) drawTree(ctx, skeleton, 1, 0, 1);
      return;
    }

    const frame = (ts: number): void => {
      if (!lastTs) lastTs = ts;
      const dt = Math.min(ts - lastTs, 50);
      lastTs = ts;
      elapsed += dt;
      timeAcc += dt;

      if (elapsed >= GROWTH_MS + HOLD_MS) {
        elapsed = 0;
        nextSeed();
        skeleton = growTree({ width: cssW, height: cssH, seed });
      }

      const t = Math.min(elapsed / GROWTH_MS, 1);
      ctx.clearRect(0, 0, cssW, cssH);
      if (skeleton) drawTree(ctx, skeleton, smoothstep(t), timeAcc, 1);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    let resizeTimer = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(setup, 150);
    });
    ro.observe(wrap);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.clearTimeout(resizeTimer);
    };
  }, []);

  return (
    <div ref={wrapRef} className={className} style={{ width: '100%', height: '100%' }}>
      <canvas ref={canvasRef} style={{ display: 'block' }} />
    </div>
  );
}

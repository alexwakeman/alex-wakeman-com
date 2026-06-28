import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { TreeCanvas } from './TreeCanvas';
import { site } from '../content/copy';

/**
 * Tall hero with a sticky, full-screen growing tree. As the user scrolls
 * through the hero band, scroll progress fades/scales/parallaxes the tree out
 * of focus while the name recedes — handing the stage to the sections below.
 */
export function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });

  const treeOpacity = useTransform(scrollYProgress, [0, 0.9], [1, 0]);
  const treeScale = useTransform(scrollYProgress, [0, 0.85], [1, 1.12]);
  const treeY = useTransform(scrollYProgress, [0, 1], [0, -90]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.4], [1, 0]);
  const textY = useTransform(scrollYProgress, [0, 0.5], [0, -40]);
  const cueOpacity = useTransform(scrollYProgress, [0, 0.15], [1, 0]);

  return (
    <section id="top" ref={ref} className="relative h-[185vh]">
      <div className="hero-sky hero-ground sticky top-0 h-screen overflow-hidden">
        <motion.div
          style={{ opacity: treeOpacity, scale: treeScale, y: treeY }}
          className="absolute inset-0"
        >
          <TreeCanvas />
        </motion.div>

        <motion.div
          style={{ opacity: textOpacity, y: textY }}
          className="relative z-10 flex h-full flex-col items-center px-6 pt-[11vh] text-center"
        >
          <p className="font-serif text-sm uppercase tracking-[0.32em] text-bark-light">
            {site.company}
          </p>
          <h1 className="font-display text-6xl leading-none text-canopy-deep drop-shadow-sm sm:text-7xl md:text-8xl">
            {site.name}
          </h1>
          <p className="mt-3 max-w-xl font-sans text-base text-ink/80 sm:text-lg">
            {site.tagline}
          </p>
        </motion.div>

        <motion.a
          href="#services"
          style={{ opacity: cueOpacity }}
          className="absolute inset-x-0 bottom-8 z-10 mx-auto flex w-fit flex-col items-center gap-1 text-bark-light"
          aria-label="Scroll to content"
        >
          <span className="text-xs uppercase tracking-widest">Scroll</span>
          <span className="animate-bob text-lg">↓</span>
        </motion.a>
      </div>
    </section>
  );
}

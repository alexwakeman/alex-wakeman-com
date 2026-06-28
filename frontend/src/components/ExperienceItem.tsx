import { motion } from 'motion/react';
import type { Experience } from '../content/experience';

/** A single timeline entry: a branch node on the trunk, then a card. */
export function ExperienceItem({ item, index }: { item: Experience; index: number }) {
  return (
    <motion.li
      className="relative pl-12"
      initial={{ opacity: 0, x: -24 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ duration: 0.55, ease: 'easeOut', delay: Math.min(index * 0.05, 0.2) }}
    >
      {/* Node on the trunk */}
      <span className="absolute left-[14px] top-1.5 h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 border-parchment bg-canopy-mid shadow" />

      <div className="rounded-2xl border border-canopy-light/40 bg-white/50 p-5 shadow-sm backdrop-blur-sm">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 className="font-serif text-xl font-semibold text-ink">
            {item.role}{' '}
            <span className="font-sans text-base font-medium text-canopy-deep">
              · {item.company}
            </span>
          </h3>
          <span className="font-mono text-xs text-bark-light">{item.period}</span>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-ink/75">{item.summary}</p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {item.tech.map((t) => (
            <li
              key={t}
              className="rounded-full bg-canopy-pale/60 px-2.5 py-0.5 font-mono text-[11px] text-canopy-deep"
            >
              {t}
            </li>
          ))}
        </ul>
      </div>
    </motion.li>
  );
}

import { Section } from './Section';
import { ExperienceItem } from './ExperienceItem';
import { experience } from '../content/experience';

export function ExperienceTimeline() {
  return (
    <Section id="experience" className="mx-auto max-w-3xl px-6 py-24">
      <p className="font-display text-3xl text-canopy-mid">…branches grow</p>
      <h2 className="mt-2 font-serif text-4xl font-semibold text-ink sm:text-5xl">
        A decade of building
      </h2>

      <ol className="relative mt-12 space-y-8">
        {/* The trunk */}
        <span
          aria-hidden
          className="absolute left-[14px] top-1 bottom-1 w-0.5 -translate-x-1/2 bg-gradient-to-b from-bark via-canopy-mid to-canopy-light"
        />
        {experience.map((item, i) => (
          <ExperienceItem key={`${item.company}-${item.period}`} item={item} index={i} />
        ))}
      </ol>
    </Section>
  );
}

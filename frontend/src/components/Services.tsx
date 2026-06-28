import { Section } from './Section';
import { pillars, servicesIntro } from '../content/copy';

export function Services() {
  return (
    <Section id="services" className="mx-auto max-w-5xl px-6 py-24">
      <p className="font-display text-3xl text-canopy-mid">From a single trunk…</p>
      <h2 className="mt-2 font-serif text-4xl font-semibold text-ink sm:text-5xl">
        What I help teams build
      </h2>
      <p className="mt-6 max-w-3xl text-lg leading-relaxed text-ink/80">{servicesIntro}</p>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {pillars.map((p) => (
          <div
            key={p.title}
            className="rounded-2xl border border-canopy-light/40 bg-white/50 p-6 shadow-sm backdrop-blur-sm transition-shadow hover:shadow-md"
          >
            <div className="mb-3 h-1.5 w-10 rounded-full bg-canopy-mid" />
            <h3 className="font-serif text-xl font-semibold text-canopy-deep">{p.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink/75">{p.body}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

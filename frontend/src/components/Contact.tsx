import { Section } from './Section';
import { site } from '../content/copy';

export function Contact() {
  return (
    <Section id="contact" className="mx-auto max-w-3xl px-6 py-24 text-center">
      <p className="font-display text-3xl text-canopy-mid">Let’s grow something</p>
      <h2 className="mt-2 font-serif text-4xl font-semibold text-ink sm:text-5xl">
        Start a conversation
      </h2>
      <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-ink/80">
        Available for technical leadership, architecture, and full-stack / AI consulting through{' '}
        {site.company}.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <a
          href={`mailto:${site.email}`}
          className="rounded-full bg-canopy-deep px-6 py-3 text-sm font-medium text-parchment transition-colors hover:bg-canopy-mid"
        >
          Email me
        </a>
        <a
          href={site.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full border border-canopy-mid px-6 py-3 text-sm font-medium text-canopy-deep transition-colors hover:bg-canopy-pale/40"
        >
          LinkedIn
        </a>
      </div>
    </Section>
  );
}

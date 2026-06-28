import { useEffect, useState } from 'react';
import { site } from '../content/copy';

const links = [
  { href: '#services', label: 'Services' },
  { href: '#experience', label: 'Experience' },
  { href: '#playground', label: 'Playground' },
  { href: '#contact', label: 'Contact' },
];

/** Minimal nav that fades in once the user scrolls past the hero. */
export function Nav() {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav
      className={`fixed inset-x-0 top-0 z-50 bg-parchment/85 backdrop-blur-sm transition-all duration-500 ${
        shown ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'
      }`}
    >
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3">
        <a
          href="#top"
          className="font-display text-2xl text-canopy-deep"
          aria-label={`${site.name} — back to top`}
        >
          {site.name}
        </a>
        <ul className="flex gap-5 text-sm font-medium text-bark">
          {links.map((l) => (
            <li key={l.href}>
              <a className="transition-colors hover:text-canopy-mid" href={l.href}>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="h-px bg-gradient-to-r from-transparent via-canopy-light/60 to-transparent" />
    </nav>
  );
}

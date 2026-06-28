import { Nav } from './components/Nav';
import { Hero } from './components/Hero';
import { Services } from './components/Services';
import { ExperienceTimeline } from './components/ExperienceTimeline';
import { Playground } from './components/Playground';
import { Contact } from './components/Contact';
import { site } from './content/copy';

export function App() {
  const year = new Date().getFullYear();

  return (
    <>
      <Nav />
      <Hero />
      <main className="relative bg-parchment">
        <Services />
        <ExperienceTimeline />
        <Playground />
        <Contact />
      </main>
      <footer className="border-t border-canopy-light/40 bg-parchment-dark/60 py-8 text-center text-sm text-bark-light">
        <p>
          © {year} {site.company} · Built with React, FastAPI & a little canvas.
        </p>
      </footer>
    </>
  );
}

export const site = {
  name: 'Alex Wakeman',
  tagline: 'Engineering leader, architect, and full-stack + AI consultant.',
  company: 'Corevo Systems Limited',
  email: 'wakemana@gmail.com',
  // TODO: confirm the exact LinkedIn vanity URL.
  linkedin: 'https://www.linkedin.com/in/alexwakeman/',
};

export const servicesIntro =
  'Through Corevo Systems Limited, I help teams design and ship resilient, ' +
  'well-architected software — from data pipelines and APIs to modern web ' +
  'front-ends and pragmatic AI integration. A decade leading engineering across ' +
  'UK government and finance, now available for technical leadership, ' +
  'architecture, and full-stack / AI consulting.';

export interface Pillar {
  title: string;
  body: string;
}

export const pillars: Pillar[] = [
  {
    title: 'Technical Leadership',
    body: 'Lead and mentor engineering teams, set technical direction, and raise delivery quality through reviews, planning, and pragmatic process.',
  },
  {
    title: 'Architecture & Platform',
    body: 'Design scalable data pipelines, APIs, and cloud platforms — from PostgreSQL performance to Kubernetes — built to last and to grow.',
  },
  {
    title: 'Full-stack & AI Delivery',
    body: 'Ship polished React / TypeScript front-ends on FastAPI back-ends, with LLM and RAG integration applied where it adds real value.',
  },
];

export const playgroundCopy = {
  title: 'AI Playground',
  intro:
    'An early sandbox. The model is stubbed for now, but the request travels ' +
    'through a real, secure API — rate-limited and origin-guarded — so the path ' +
    'is production-ready the day a model is wired in.',
  placeholder: 'Plant a thought…',
  button: 'Grow a reply',
};

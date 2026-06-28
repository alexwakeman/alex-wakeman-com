export interface Experience {
  company: string;
  role: string;
  period: string;
  summary: string;
  tech: string[];
}

// The last ~10 years, condensed. Source: CV.
export const experience: Experience[] = [
  {
    company: 'UK Home Office',
    role: 'Engineering Lead',
    period: 'Oct 2020 — Present',
    summary:
      'Lead a team of eight delivering an end-to-end data-analytics platform — pipelines, APIs and UIs — that surfaces time-critical insights to counter-terrorism officers. Drove the architecture, a 10× PostgreSQL performance gain, a Java→Python FastAPI migration, and a Bedrock-backed RAG service.',
    tech: ['Python', 'FastAPI', 'PostgreSQL', 'Kafka', 'Kubernetes', 'AWS', 'React'],
  },
  {
    company: 'Capital One',
    role: 'Senior Software Engineer',
    period: 'Nov 2019 — Jun 2020',
    summary:
      'Designed and delivered a threat-modelling web application adopted across the bank’s security division, improving early risk identification in system designs.',
    tech: ['React', 'Redux-Saga', 'Python', 'FastAPI', 'AWS'],
  },
  {
    company: 'Ministry of Justice',
    role: 'Software Engineer',
    period: 'Sep 2018 — Nov 2019',
    summary:
      'Delivered the public online divorce service end-to-end, integrating a complex multi-stage legal process with internal case management.',
    tech: ['Node', 'Express', 'Java', 'Spring Boot', 'Azure', 'Kubernetes'],
  },
  {
    company: 'UK Home Office · Border Force',
    role: 'Full-stack Developer',
    period: 'Dec 2017 — Sep 2018',
    summary:
      'Re-platformed Border Force tooling — an Angular rewrite plus high-throughput event processing feeding officers near real-time data.',
    tech: ['Angular', 'Java', 'Spring Boot', 'Apache Camel', 'RabbitMQ'],
  },
  {
    company: 'Close Brothers',
    role: 'Lead Developer',
    period: 'Jul 2017 — Dec 2017',
    summary:
      'Led an offshore team building secure e-signature credit-agreement and payment journeys for customers.',
    tech: ['Node', 'Angular', 'React', 'Kubernetes'],
  },
  {
    company: 'YouView TV',
    role: 'Full-stack Developer',
    period: 'Dec 2015 — Sep 2016',
    summary:
      'Built a suite of TypeScript APIs abstracting digital-TV hardware for internal engineers, with an async, performance-first design.',
    tech: ['TypeScript', 'Node', 'RxJS'],
  },
];

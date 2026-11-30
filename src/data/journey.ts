export interface JourneyMilestone {
  id: string;
  period: string;
  kind: 'ACADEMIC' | 'COMMUNITY' | 'HACKATHON' | 'EXPLORATION';
  title: string;
  context: string;
  description: string;
  tags: string[];
}

export const JOURNEY_MILESTONES: JourneyMilestone[] = [
  {
    id: 'cse-ai-start',
    period: 'FOUNDATION',
    kind: 'ACADEMIC',
    title: 'Computer Science & Artificial Intelligence',
    context: 'First-Year Undergraduate',
    description:
      'Began my B.Tech in Computer Science and AI—turning early curiosity about intelligent machines and interactive interfaces into daily hands-on building.',
    tags: ['CSE-AI', 'Foundations', 'Creative Code'],
  },
  {
    id: 'ecell-sstc',
    period: 'ONGOING',
    kind: 'COMMUNITY',
    title: 'E-Cell SSTC — Graphic Design Volunteer',
    context: 'Entrepreneurship Cell · SSTC',
    description:
      'Contributing visual communication, event graphics, and creative design support for student-led entrepreneurship initiatives.',
    tags: ['Visual Design', 'Student Community', 'SSTC'],
  },
  {
    id: 'hackbios',
    period: '2026',
    kind: 'HACKATHON',
    title: 'HackBIOS 3.0 — Team ASTRA Finalist',
    context: 'Hackathon Finalist',
    description:
      'Collaborated with Team ASTRA to prototype, refine, and present a working solution under tight hackathon constraints, reaching the finals.',
    tags: ['Team ASTRA', 'Finalist', 'Rapid Prototyping'],
  },
  {
    id: 'hackasol',
    period: '2026',
    kind: 'HACKATHON',
    title: 'Hack-a-Sol 5.0 — IIIT Naya Raipur',
    context: 'Participated with ZKure',
    description:
      'Built and presented ZKure, a privacy-focused healthcare records and consent-management prototype exploring user-controlled medical data flows.',
    tags: ['ZKure', 'IIIT Naya Raipur', 'Privacy UX'],
  },
  {
    id: 'rose-universe',
    period: 'NOW',
    kind: 'EXPLORATION',
    title: 'A Little Corner of My Universe',
    context: 'AI · Web3 · Interactive 3D Worlds',
    description:
      'Continuing to bridge AI tooling, smart-contract security experiments, space-inspired concepts, and real-time 3D web craft—one prototype at a time.',
    tags: ['Three.js', 'WebGL', 'Continuous Learning'],
  },
];

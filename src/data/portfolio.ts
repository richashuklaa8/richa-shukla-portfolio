export interface AtmospherePreset {
  id: 'obsidian' | 'moonlit' | 'cherry';
  name: string;
  subtitle: string;
  bgHex: string;
  fogHex: string;
  primaryLight: string;
  secondaryLight: string;
  accentLight: string;
  goldLight: string;
}

export const ATMOSPHERE_PRESETS: Record<AtmospherePreset['id'], AtmospherePreset> = {
  obsidian: {
    id: 'obsidian',
    name: 'Obsidian Garden',
    subtitle: 'Midnight plum · iridescent lavender · champagne gold',
    bgHex: '#06040b',
    fogHex: '#0b0716',
    primaryLight: '#d8c6ff',
    secondaryLight: '#f2bfd8',
    accentLight: '#faf7ff',
    goldLight: '#f4d8b8',
  },
  moonlit: {
    id: 'moonlit',
    name: 'Moonlit Pearl',
    subtitle: 'Celestial blue · iridescent silver · opalescent pearl',
    bgHex: '#060816',
    fogHex: '#0b0f26',
    primaryLight: '#e7dff0',
    secondaryLight: '#b9c6ff',
    accentLight: '#faf7ff',
    goldLight: '#f3dfc1',
  },
  cherry: {
    id: 'cherry',
    name: 'Dusty Lilac Dusk',
    subtitle: 'Midnight plum · dusty lilac · soft blush pink',
    bgHex: '#0c040e',
    fogHex: '#18091a',
    primaryLight: '#f2bfd8',
    secondaryLight: '#b9a4e8',
    accentLight: '#fff0f7',
    goldLight: '#f5d7b5',
  },
};

export const SITE_IDENTITY = {
  brand: 'Richa Shukla',
  owner: 'Richa Shukla',
  tagline: 'Building at the intersection of intelligence, imagination and technology.',
  supportingLine: 'Computer Science & AI Student · Creative Developer · Curious Builder',
  primaryCta: 'ENTER THE GARDEN',
  secondaryCta: 'EXPLORE ARTIFACTS',
  coordinates: "21° 11' N · 81° 20' E",
  specimenLabel: 'SPECIMEN Nº 001 — LUMEN FLORA',
} as const;

export const NAV_ITEMS = [
  { id: 'home', label: 'SANCTUARY', navShort: 'HOME', realmName: 'The Flower Sanctuary', index: '00' },
  { id: 'about', label: 'LIBRARY', navShort: 'ABOUT', realmName: 'The Enchanted Library', index: '01' },
  { id: 'projects', label: 'GARDEN', navShort: 'PROJECTS', realmName: 'The Artifact Garden', index: '02' },
  { id: 'journey', label: 'PATH', navShort: 'JOURNEY', realmName: 'The Starlight Path', index: '03' },
  { id: 'interests', label: 'OBSERVATORY', navShort: 'INTERESTS', realmName: 'The Constellation Observatory', index: '04' },
  { id: 'contact', label: 'MOONLIT POND', navShort: 'CONTACT', realmName: 'The Moonlit Sanctuary', index: '05' },
] as const;

export type SectionId = (typeof NAV_ITEMS)[number]['id'];

export const ABOUT_CONTENT = {
  kicker: '01 — THE ENCHANTED LIBRARY · ABOUT ME',
  headlineLead: 'Curiosity is',
  headlineAccent: 'my kind of magic.',
  introParagraphs: [
    "I'm a first-year Computer Science and AI student fascinated by the space where technology meets imagination.",
    "I'm exploring how intelligent systems, creative development, automation and emerging technologies can shape experiences beyond conventional interfaces.",
    'I enjoy experimenting, building projects, participating in hackathons and learning by creating.',
  ],
  facets: [
    {
      label: 'ACADEMIC FOUNDATION',
      title: 'B.Tech in Computer Science & AI',
      detail:
        'First-year undergraduate building fundamentals in algorithms, intelligent systems, software engineering, and interactive web architecture.',
    },
    {
      label: 'CURRENTLY EXPLORING',
      title: 'Intelligence Meets Atmosphere',
      detail:
        'Bridging practical AI tooling, smart-contract security workflows, privacy-first prototypes, SpaceTech concepts, and expressive 3D web experiences.',
    },
    {
      label: 'APPROACH TO BUILDING',
      title: 'Learning by Creating',
      detail:
        'Turning open questions into working prototypes—experimenting in public, collaborating at hackathons, and refining every detail through iteration.',
    },
  ],
} as const;

export const CONTACT_CONTENT = {
  kicker: '05 — THE MOONLIT SANCTUARY',
  headlineLead: "Let's build",
  headlineAccent: 'something extraordinary.',
  closingStatement: "Have an interesting idea? Let's build something extraordinary.",
  email: 'riichashukla8@gmail.com',
  links: [
    {
      label: 'GitHub',
      handle: '@richashuklaa8',
      url: 'https://github.com/richashuklaa8',
      kind: 'external' as const,
    },
    {
      label: 'LinkedIn',
      handle: 'in/richashukla8',
      url: 'https://www.linkedin.com/in/richashukla8',
      kind: 'external' as const,
    },
    {
      label: 'X',
      handle: '@richashuklaa8',
      url: 'https://x.com/richashuklaa8',
      kind: 'external' as const,
    },
    {
      label: 'LeetCode',
      handle: 'u/richaaa8',
      url: 'https://leetcode.com/u/richaaa8',
      kind: 'external' as const,
    },
    {
      label: 'Email',
      handle: 'riichashukla8@gmail.com',
      url: 'mailto:riichashukla8@gmail.com',
      kind: 'mail' as const,
    },
  ],
} as const;

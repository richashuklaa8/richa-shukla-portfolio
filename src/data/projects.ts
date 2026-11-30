export type ArtifactKind =
  | 'archive'
  | 'security'
  | 'frontier'
  | 'planetary'
  | 'vault';

export interface ProjectItem {
  id: string;
  index: string;
  name: string;
  category: string;
  metaphor: string;
  artifactKind: ArtifactKind;
  description: string;
  honestNote: string;
  technologies: string[];
  githubUrl: string;
  accentColor: string;
  secondaryColor: string;
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'studymate',
    index: '01',
    name: 'StudyMate',
    category: 'AI / KNOWLEDGE ASSISTANT',
    metaphor: 'Luminous Floating Knowledge Archive',
    artifactKind: 'archive',
    description:
      'AI-powered PDF study assistant that extracts and summarizes information from PDF notes into clearer, structured study material.',
    honestNote:
      'Built around document parsing and prompt-driven summarization workflows to make dense lecture PDFs easier to review.',
    technologies: ['Python', 'Flask', 'Gemini API', 'PyPDF'],
    githubUrl: 'https://github.com/richashuklaa8/StudyMate',
    accentColor: '#d9c4ff',
    secondaryColor: '#f5e1c8',
  },
  {
    id: 'vulnex',
    index: '02',
    name: 'VULNEX',
    category: 'WEB3 / SECURITY PROTOTYPE',
    metaphor: 'Holographic Security Lattice',
    artifactKind: 'security',
    description:
      'AI-assisted Solidity security analysis prototype—an experimental concept for inspecting smart-contract code and explaining potential security issues.',
    honestNote:
      'Experimental prototype exploring how AI explanations can support early smart-contract review rather than replace formal audits.',
    technologies: ['Solidity', 'Ethereum', 'ethers.js', 'AI'],
    githubUrl: 'https://github.com/richashuklaa8/VULNEX',
    accentColor: '#d89ef4',
    secondaryColor: '#a9c8ff',
  },
  {
    id: 'cosmic-frontier',
    index: '03',
    name: 'Cosmic Frontier',
    category: 'INTERACTIVE GAME',
    metaphor: 'Miniature Celestial Exploration Craft',
    artifactKind: 'frontier',
    description:
      '2D browser-based space exploration and survival game centered on discovery, atmospheric traversal, and responsive arcade mechanics.',
    honestNote:
      'Created directly for the browser using Phaser 3 to practice game loops, collision systems, and interactive world feel.',
    technologies: ['HTML', 'CSS', 'JavaScript', 'Phaser 3'],
    githubUrl: 'https://github.com/richashuklaa8/cosmic-frontier',
    accentColor: '#f2bfd8',
    secondaryColor: '#9fb4ff',
  },
  {
    id: 'cosmix',
    index: '04',
    name: 'COSMIX',
    category: 'SPACETECH CONCEPT',
    metaphor: 'Miniature Planetary System',
    artifactKind: 'planetary',
    description:
      '3D space exploration and astronaut mission-training concept exploring off-world simulation, orbital navigation, and spatial storytelling.',
    honestNote:
      'An evolving concept repository documenting mission-training ideas and 3D space-environment experimentation.',
    technologies: ['3D', 'SpaceTech', 'Mission Training Concept'],
    githubUrl: 'https://github.com/richashuklaa8/COSMIX-SPACE-EXPLORATION',
    accentColor: '#e7dff0',
    secondaryColor: '#c8b6ff',
  },
  {
    id: 'zkure',
    index: '05',
    name: 'ZKure',
    category: 'HACKATHON PROTOTYPE',
    metaphor: 'Translucent Protected Digital Vault',
    artifactKind: 'vault',
    description:
      'Privacy-focused healthcare records and consent-management hackathon prototype built for Hack-a-Sol 5.0.',
    honestNote:
      'Hackathon prototype demonstrating consent-management UX and architecture; does not implement production zero-knowledge proofs or deployed blockchain infrastructure.',
    technologies: ['React', 'TypeScript', 'Express', 'SQLite'],
    githubUrl: 'https://github.com/richashuklaa8/ZKure',
    accentColor: '#f0b9e7',
    secondaryColor: '#b7f4dc',
  },
];

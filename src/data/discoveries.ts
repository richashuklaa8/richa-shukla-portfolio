import type { SectionId } from './portfolio';

export type RelicKind =
  | 'orb'
  | 'crystal'
  | 'key'
  | 'leaf'
  | 'butterfly'
  | 'mushroom'
  | 'spirit'
  | 'door';

export interface EnchantedRelic {
  id: string;
  name: string;
  realmId: SectionId;
  realmLabel: string;
  kind: RelicKind;
  whisper: string;
  lore: string;
  position: [number, number, number];
  color: string;
  accentColor: string;
}

export const ENCHANTED_RELICS: EnchantedRelic[] = [
  {
    id: 'moonpetal-orb',
    name: 'Moonpetal Dew Orb',
    realmId: 'home',
    realmLabel: 'Flower Sanctuary',
    kind: 'orb',
    whisper: 'A drop of morning starlight resting near the Lumen Flora.',
    lore: 'Gathers faint memories of every new idea before it takes root in code.',
    position: [-1.45, -0.78, 1.35],
    color: '#e7dff0',
    accentColor: '#c8b6ff',
  },
  {
    id: 'sanctuary-door',
    name: 'Ancient Willow Door',
    realmId: 'home',
    realmLabel: 'Flower Sanctuary',
    kind: 'door',
    whisper: 'A tiny enchanted threshold carved into the luminous tree.',
    lore: 'Behind every line of code lies a quiet doorway into an unseen world.',
    position: [3.45, -1.25, -1.7],
    color: '#f4d8b8',
    accentColor: '#d89ef4',
  },
  {
    id: 'celestial-key',
    name: 'Starlight Archive Key',
    realmId: 'about',
    realmLabel: 'Enchanted Library',
    kind: 'key',
    whisper: 'Turns the invisible locks of curiosity and first principles.',
    lore: 'Forged from champagne gold and silver glass for those who learn by building.',
    position: [-2.85, 0.85, -8.8],
    color: '#f4d8b8',
    accentColor: '#faf7ff',
  },
  {
    id: 'silver-leaf',
    name: 'Iridescent Folio Leaf',
    realmId: 'about',
    realmLabel: 'Enchanted Library',
    kind: 'leaf',
    whisper: 'A living bookmark drifting between floating grimoires.',
    lore: 'Preserves sketches of intelligent systems, algorithms, and midnight notes.',
    position: [2.75, -0.55, -11.3],
    color: '#d9c4ff',
    accentColor: '#f2bfd8',
  },
  {
    id: 'prism-butterfly',
    name: 'Prism Wing Butterfly',
    realmId: 'projects',
    realmLabel: 'Artifact Garden',
    kind: 'butterfly',
    whisper: 'Pollinates digital sculptures with iridescent dust.',
    lore: 'Flutters between StudyMate, VULNEX, Cosmic Frontier, COSMIX, and ZKure.',
    position: [-0.85, 1.25, -16.8],
    color: '#f2bfd8',
    accentColor: '#c8b6ff',
  },
  {
    id: 'glimmercap-crystal',
    name: 'Starlight Quartz Spire',
    realmId: 'journey',
    realmLabel: 'Starlight Path',
    kind: 'crystal',
    whisper: 'Hums with momentum from late-night hackathon sprints.',
    lore: 'Each facet reflects a milestone along an evolving builder journey.',
    position: [1.95, -0.65, -27.2],
    color: '#b9a4e8',
    accentColor: '#f4d8b8',
  },
  {
    id: 'astral-spirit',
    name: 'Observatory Light Spirit',
    realmId: 'interests',
    realmLabel: 'Constellation Observatory',
    kind: 'spirit',
    whisper: 'A curious wisp tracing threads between distant fields.',
    lore: 'Connects AI, Web3, Autonomous Worlds, SpaceTech, and Creative 3D craft.',
    position: [-2.4, 1.4, -35.8],
    color: '#faf7ff',
    accentColor: '#b9c6ff',
  },
  {
    id: 'pond-lantern-spirit',
    name: 'Moonlit Pond Wisp',
    realmId: 'contact',
    realmLabel: 'Moonlit Sanctuary',
    kind: 'mushroom',
    whisper: 'Keeps a quiet lantern lit for fellow dreamers & collaborators.',
    lore: 'Resting beside the moonlit ripples where new conversations begin.',
    position: [2.15, -0.82, -45.4],
    color: '#f2bfd8',
    accentColor: '#f4d8b8',
  },
];

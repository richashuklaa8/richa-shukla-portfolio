export interface InterestNode {
  id: string;
  index: string;
  name: string;
  shortLabel: string;
  constellationPosition: [number, number, number];
  color: string;
  glowColor: string;
  explorationNote: string;
  curiosityQuestion: string;
  connectedTo: string[];
}

export const INTERESTS: InterestNode[] = [
  {
    id: 'ai-ml',
    index: '01',
    name: 'Artificial Intelligence and Machine Learning',
    shortLabel: 'AI & ML',
    constellationPosition: [-2.1, 1.35, 0.25],
    color: '#d9c4ff',
    glowColor: '#9c78ff',
    explorationNote:
      'Learning how models reason, summarize, and assist human workflows—applied in early experiments like StudyMate and VULNEX.',
    curiosityQuestion: 'How can intelligent systems feel like thoughtful collaborators rather than opaque black boxes?',
    connectedTo: ['web3', 'autonomous-worlds', 'software-eng'],
  },
  {
    id: 'web3',
    index: '02',
    name: 'Web3 and Blockchain',
    shortLabel: 'Web3 & Blockchain',
    constellationPosition: [-0.4, 1.85, -0.4],
    color: '#d89ef4',
    glowColor: '#b96cff',
    explorationNote:
      'Exploring decentralized protocols, smart-contract mechanics, and security analysis workflows with tools like Solidity and ethers.js.',
    curiosityQuestion: 'What makes decentralized systems safer, more transparent, and genuinely intuitive to verify?',
    connectedTo: ['ai-ml', 'software-eng'],
  },
  {
    id: 'autonomous-worlds',
    index: '03',
    name: 'Autonomous Worlds',
    shortLabel: 'Autonomous Worlds',
    constellationPosition: [1.55, 1.45, 0.1],
    color: '#f2bfd8',
    glowColor: '#e085c4',
    explorationNote:
      'Studying persistent digital environments with emergent rules, agentic behavior, and living simulation dynamics.',
    curiosityQuestion: 'What happens when a digital space continues evolving with its own internal logic?',
    connectedTo: ['ai-ml', 'interactive-3d', 'space-tech'],
  },
  {
    id: 'robotics',
    index: '04',
    name: 'Robotics and Automation',
    shortLabel: 'Robotics & Automation',
    constellationPosition: [2.25, 0.05, -0.35],
    color: '#e7dff0',
    glowColor: '#a6b8ff',
    explorationNote:
      'Curious about how software intelligence crosses into physical sensing, actuation, and autonomous real-world systems.',
    curiosityQuestion: 'How do perception, control loops, and intelligent planning unite in physical machines?',
    connectedTo: ['space-tech', 'ai-ml'],
  },
  {
    id: 'space-tech',
    index: '05',
    name: 'Space Technology',
    shortLabel: 'Space Technology',
    constellationPosition: [1.45, -1.35, 0.2],
    color: '#faf7ff',
    glowColor: '#8ba4ff',
    explorationNote:
      'Drawn to orbital mechanics, mission simulation, and futuristic interfaces—sparking projects like Cosmic Frontier and COSMIX.',
    curiosityQuestion: 'How can interactive software help us visualize, train for, and imagine life beyond Earth?',
    connectedTo: ['autonomous-worlds', 'robotics', 'interactive-3d'],
  },
  {
    id: 'creative-dev',
    index: '06',
    name: 'Creative Development',
    shortLabel: 'Creative Dev',
    constellationPosition: [-0.2, -1.65, 0.4],
    color: '#f5c7e6',
    glowColor: '#d989dd',
    explorationNote:
      'Blending shaders, typography, motion choreography, and code to craft digital experiences with unmistakable atmosphere.',
    curiosityQuestion: 'Why settle for flat templates when code can feel poetic, tactile, and alive?',
    connectedTo: ['interactive-3d', 'software-eng'],
  },
  {
    id: 'interactive-3d',
    index: '07',
    name: 'Interactive 3D Experiences',
    shortLabel: 'Interactive 3D',
    constellationPosition: [-1.85, -1.15, -0.15],
    color: '#c8b6ff',
    glowColor: '#9c78ff',
    explorationNote:
      'Building real-time WebGL scenes with Three.js, React Three Fiber, procedural geometry, and custom lighting.',
    curiosityQuestion: 'How do we render surreal, sculptural 3D worlds smoothly right inside a browser?',
    connectedTo: ['creative-dev', 'autonomous-worlds', 'space-tech'],
  },
  {
    id: 'software-eng',
    index: '08',
    name: 'Software Engineering',
    shortLabel: 'Software Engineering',
    constellationPosition: [-0.15, 0.15, 0.55],
    color: '#f5effd',
    glowColor: '#cbb2ff',
    explorationNote:
      'Strengthening core full-stack craft—clean architecture, TypeScript discipline, API design, and problem-solving.',
    curiosityQuestion: 'How do clean abstractions turn ambitious creative ideas into reliable, maintainable systems?',
    connectedTo: ['ai-ml', 'web3', 'creative-dev'],
  },
];

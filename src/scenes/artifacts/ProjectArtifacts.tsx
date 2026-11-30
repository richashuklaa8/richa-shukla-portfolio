import { useRef, useState } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { PROJECTS, type ProjectItem } from '../../data/projects';

interface ProjectArtifactsProps {
  activeIndex: number;
  onSelectProject: (index: number) => void;
  reducedMotion: boolean;
  isMobile: boolean;
  onHoverChange?: (label: string | null) => void;
}

/**
 * 01. StudyMate: Luminous floating knowledge archive (nested glass folios & orbiting index ring)
 */
function StudyMateArtifact({ active, color, secondary }: { active: boolean; color: string; secondary: string }) {
  const ringRef = useRef<THREE.Mesh>(null);
  const pagesRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (ringRef.current) ringRef.current.rotation.z = t * 0.4;
    if (pagesRef.current) {
      pagesRef.current.rotation.y = Math.sin(t * 0.6) * 0.25;
      pagesRef.current.position.y = Math.sin(t * 1.1) * 0.05;
    }
  });

  return (
    <group>
      <group ref={pagesRef}>
        {[-0.14, 0, 0.14].map((zOff, i) => (
          <mesh key={i} position={[i * 0.04 - 0.04, i * 0.03 - 0.03, zOff]} rotation={[0.12, -0.2 + i * 0.12, 0]}>
            <boxGeometry args={[0.58, 0.78, 0.025]} />
            <meshPhysicalMaterial
              color="#22163b"
              emissive={i === 1 ? color : secondary}
              emissiveIntensity={active ? 0.65 : 0.25}
              transparent
              opacity={0.78}
              roughness={0.12}
              metalness={0.35}
              clearcoat={1}
            />
          </mesh>
        ))}
        {/* Golden knowledge spine */}
        <mesh position={[-0.31, 0, 0]} rotation={[0.12, 0, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 0.82, 12]} />
          <meshStandardMaterial color={secondary} emissive={secondary} emissiveIntensity={1.1} metalness={0.8} roughness={0.2} />
        </mesh>
      </group>
      <mesh ref={ringRef} rotation={[1.15, 0.2, 0]}>
        <torusGeometry args={[0.68, 0.009, 8, 72]} />
        <meshBasicMaterial color={color} transparent opacity={active ? 0.85 : 0.35} />
      </mesh>
    </group>
  );
}

/**
 * 02. VULNEX: Intricate holographic security lattice & scanning rings
 */
function VulnexArtifact({ active, color, secondary }: { active: boolean; color: string; secondary: string }) {
  const outerRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);
  const scanRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (outerRef.current) {
      outerRef.current.rotation.y = t * 0.35;
      outerRef.current.rotation.x = Math.sin(t * 0.4) * 0.25;
    }
    if (innerRef.current) {
      innerRef.current.rotation.y = -t * 0.55;
      innerRef.current.rotation.z = t * 0.28;
    }
    if (scanRef.current) {
      scanRef.current.position.y = Math.sin(t * 1.4) * 0.42;
    }
  });

  return (
    <group>
      <mesh ref={outerRef}>
        <icosahedronGeometry args={[0.54, 0]} />
        <meshBasicMaterial color={color} wireframe transparent opacity={active ? 0.78 : 0.35} />
      </mesh>
      <mesh ref={innerRef}>
        <octahedronGeometry args={[0.32, 0]} />
        <meshPhysicalMaterial
          color="#1e1238"
          emissive={secondary}
          emissiveIntensity={active ? 1.05 : 0.4}
          roughness={0.14}
          metalness={0.6}
          transparent
          opacity={0.82}
        />
      </mesh>
      <mesh ref={scanRef} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.62, 0.008, 8, 64]} />
        <meshBasicMaterial color={secondary} transparent opacity={active ? 0.8 : 0.3} />
      </mesh>
    </group>
  );
}

/**
 * 03. Cosmic Frontier: Miniature celestial exploration environment & orbiting micro-craft
 */
function CosmicFrontierArtifact({ active, color, secondary }: { active: boolean; color: string; secondary: string }) {
  const craftRef = useRef<THREE.Group>(null);
  const planetRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (planetRef.current) planetRef.current.rotation.y = t * 0.22;
    if (craftRef.current) {
      const a = t * 0.9;
      craftRef.current.position.set(Math.cos(a) * 0.65, Math.sin(a * 1.3) * 0.18, Math.sin(a) * 0.65);
      craftRef.current.rotation.y = -a;
    }
  });

  return (
    <group>
      <mesh ref={planetRef}>
        <dodecahedronGeometry args={[0.36, 1]} />
        <meshPhysicalMaterial
          color="#24163c"
          emissive={secondary}
          emissiveIntensity={active ? 0.72 : 0.3}
          roughness={0.28}
          metalness={0.4}
          flatShading
        />
      </mesh>
      <mesh rotation={[1.25, 0.35, 0]}>
        <torusGeometry args={[0.66, 0.007, 8, 64]} />
        <meshBasicMaterial color={color} transparent opacity={active ? 0.7 : 0.3} />
      </mesh>
      <group ref={craftRef}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.065, 0.22, 6]} />
          <meshStandardMaterial color="#faf7ff" emissive={color} emissiveIntensity={1.3} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * 04. COSMIX: Miniature planetary system with radiant star & tilted ecliptic moons
 */
function CosmixArtifact({ active, color, secondary }: { active: boolean; color: string; secondary: string }) {
  const moonARef = useRef<THREE.Mesh>(null);
  const moonBRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (moonARef.current) {
      moonARef.current.position.set(Math.cos(t * 0.75) * 0.54, 0, Math.sin(t * 0.75) * 0.54);
    }
    if (moonBRef.current) {
      moonBRef.current.position.set(Math.cos(-t * 0.45 + 1.8) * 0.78, Math.sin(t * 0.5) * 0.14, Math.sin(-t * 0.45 + 1.8) * 0.78);
    }
  });

  return (
    <group rotation={[0.28, 0, -0.18]}>
      <mesh>
        <sphereGeometry args={[0.24, 24, 24]} />
        <meshStandardMaterial
          color="#faf7ff"
          emissive={color}
          emissiveIntensity={active ? 1.55 : 0.75}
          roughness={0.1}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.54, 0.006, 6, 64]} />
        <meshBasicMaterial color={secondary} transparent opacity={0.55} />
      </mesh>
      <mesh rotation={[Math.PI / 2 + 0.2, 0, 0]}>
        <torusGeometry args={[0.78, 0.005, 6, 64]} />
        <meshBasicMaterial color={color} transparent opacity={0.42} />
      </mesh>
      <mesh ref={moonARef}>
        <sphereGeometry args={[0.075, 16, 16]} />
        <meshStandardMaterial color={secondary} emissive={secondary} emissiveIntensity={0.8} />
      </mesh>
      <mesh ref={moonBRef}>
        <sphereGeometry args={[0.055, 16, 16]} />
        <meshStandardMaterial color="#f2bfd8" emissive="#f2bfd8" emissiveIntensity={0.8} />
      </mesh>
    </group>
  );
}

/**
 * 05. ZKure: Translucent protected digital vault enclosing a glowing consent core
 */
function ZkureArtifact({ active, color, secondary }: { active: boolean; color: string; secondary: string }) {
  const shellRef = useRef<THREE.Mesh>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (shellRef.current) shellRef.current.rotation.y = t * 0.25;
    if (ringARef.current) ringARef.current.rotation.z = t * 0.5;
    if (ringBRef.current) ringBRef.current.rotation.x = -t * 0.45;
  });

  return (
    <group>
      <mesh ref={shellRef}>
        <boxGeometry args={[0.62, 0.62, 0.62]} />
        <meshPhysicalMaterial
          color="#1d1433"
          emissive={color}
          emissiveIntensity={active ? 0.35 : 0.15}
          transparent
          opacity={0.44}
          roughness={0.08}
          metalness={0.25}
          clearcoat={1}
        />
      </mesh>
      <mesh>
        <octahedronGeometry args={[0.2, 1]} />
        <meshStandardMaterial
          color="#f5effd"
          emissive={secondary}
          emissiveIntensity={active ? 1.65 : 0.8}
        />
      </mesh>
      <mesh ref={ringARef} rotation={[0.4, 0.2, 0]}>
        <torusGeometry args={[0.58, 0.008, 8, 64]} />
        <meshBasicMaterial color={color} transparent opacity={active ? 0.78 : 0.35} />
      </mesh>
      <mesh ref={ringBRef} rotation={[-0.6, 0.4, 0]}>
        <torusGeometry args={[0.68, 0.006, 8, 64]} />
        <meshBasicMaterial color={secondary} transparent opacity={active ? 0.65 : 0.25} />
      </mesh>
    </group>
  );
}

function ArtifactBody({ project, active }: { project: ProjectItem; active: boolean }) {
  switch (project.artifactKind) {
    case 'archive':
      return <StudyMateArtifact active={active} color={project.accentColor} secondary={project.secondaryColor} />;
    case 'security':
      return <VulnexArtifact active={active} color={project.accentColor} secondary={project.secondaryColor} />;
    case 'frontier':
      return <CosmicFrontierArtifact active={active} color={project.accentColor} secondary={project.secondaryColor} />;
    case 'planetary':
      return <CosmixArtifact active={active} color={project.accentColor} secondary={project.secondaryColor} />;
    case 'vault':
      return <ZkureArtifact active={active} color={project.accentColor} secondary={project.secondaryColor} />;
  }
}

export default function ProjectArtifacts({
  activeIndex,
  onSelectProject,
  reducedMotion,
  isMobile,
  onHoverChange,
}: ProjectArtifactsProps) {
  const carouselRef = useRef<THREE.Group>(null);
  const slotRefs = useRef<(THREE.Group | null)[]>([]);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const smoothRotation = useRef(0);

  const count = PROJECTS.length;
  const orbitRadius = isMobile ? 1.45 : 2.15;

  useFrame(({ clock, pointer, camera }, delta) => {
    if (Math.abs(-18.2 - camera.position.z) > 26) return;
    const dt = Math.min(delta, 0.05);
    const targetRot = -(activeIndex / count) * Math.PI * 2;

    // Shortest-path angular interpolation around the orbital carousel
    let diff = targetRot - smoothRotation.current;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    smoothRotation.current += diff * Math.min(1, dt * 4.2);

    if (carouselRef.current) {
      carouselRef.current.rotation.y = smoothRotation.current;
      carouselRef.current.rotation.x = reducedMotion
        ? 0.12
        : THREE.MathUtils.damp(carouselRef.current.rotation.x, 0.14 - pointer.y * 0.08, 3, dt);
    }

    const t = reducedMotion ? 0 : clock.elapsedTime;
    for (let i = 0; i < count; i++) {
      const slot = slotRefs.current[i];
      if (!slot) continue;
      // Keep each artifact upright facing front while carousel turns
      slot.rotation.y = -smoothRotation.current + (hoveredIdx === i ? pointer.x * 0.35 : 0);
      const isFocused = i === activeIndex;
      const targetScale = isFocused ? (isMobile ? 1.12 : 1.38) : hoveredIdx === i ? 0.72 : 0.52;
      const s = THREE.MathUtils.damp(slot.scale.x, targetScale, 5, dt);
      slot.scale.setScalar(s);
      slot.position.y = Math.sin(t * 1.1 + i * 1.4) * (isFocused ? 0.09 : 0.04);
    }
  });

  const stagePosition: [number, number, number] = isMobile
    ? [0, 0.75, -18.5]
    : [1.35, 0.1, -18.2];

  return (
    <group position={stagePosition}>
      {/* Orbital guide ring + champagne filigree ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[orbitRadius, 0.006, 8, 128]} />
        <meshBasicMaterial color="#d8c6ff" transparent opacity={0.26} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.82, 0]}>
        <torusGeometry args={[orbitRadius * 1.15, 0.005, 6, 96]} />
        <meshBasicMaterial color="#f4d8b8" transparent opacity={0.18} />
      </mesh>

      <group ref={carouselRef}>
        {PROJECTS.map((project, i) => {
          const angle = (i / count) * Math.PI * 2;
          const x = Math.sin(angle) * orbitRadius;
          const z = Math.cos(angle) * orbitRadius;
          const isFocused = i === activeIndex;

          return (
            <group
              key={project.id}
              position={[x, 0, z]}
              ref={(el) => {
                slotRefs.current[i] = el;
              }}
              onClick={(e: ThreeEvent<MouseEvent>) => {
                e.stopPropagation();
                onSelectProject(i);
              }}
              onPointerOver={(e: ThreeEvent<PointerEvent>) => {
                e.stopPropagation();
                setHoveredIdx(i);
                document.body.style.cursor = 'pointer';
                onHoverChange?.(`${project.name} · ${project.metaphor}`);
              }}
              onPointerOut={() => {
                setHoveredIdx(null);
                document.body.style.cursor = 'auto';
                onHoverChange?.(null);
              }}
            >
              <ArtifactBody project={project} active={isFocused || hoveredIdx === i} />
            </group>
          );
        })}
      </group>
    </group>
  );
}

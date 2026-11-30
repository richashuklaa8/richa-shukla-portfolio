import { useMemo, useRef, useState } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';

interface GlassMonolithsProps {
  reducedMotion: boolean;
  isMobile: boolean;
  accentColor: string;
  goldColor?: string;
  onBookInspect?: (message: string) => void;
  onHoverChange?: (label: string | null) => void;
}

interface ShardData {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  speed: number;
  phase: number;
}

interface FloatingBookData {
  position: [number, number, number];
  rotation: [number, number, number];
  color: string;
  inscription: string;
  phase: number;
}

/**
 * The Enchanted Library (About Zone):
 * Floating translucent glass architectural fragments, curved celestial arches,
 * glowing inscribed rune rings, and floating enchanted books.
 */
export default function GlassMonoliths({
  reducedMotion,
  isMobile,
  accentColor,
  goldColor = '#f4d8b8',
  onBookInspect,
  onHoverChange,
}: GlassMonolithsProps) {
  const groupRef = useRef<THREE.Group>(null);
  const archARef = useRef<THREE.Mesh>(null);
  const archBRef = useRef<THREE.Mesh>(null);
  const runeRingRef = useRef<THREE.Mesh>(null);
  const shardRefs = useRef<(THREE.Mesh | null)[]>([]);
  const bookRefs = useRef<(THREE.Group | null)[]>([]);
  const [hoveredBookIdx, setHoveredBookIdx] = useState<number | null>(null);

  const shards = useMemo<ShardData[]>(() => {
    const items: ShardData[] = [
      { position: [-4.2, 0.8, -7.8], rotation: [0.2, 0.4, 0.15], scale: [0.55, 2.1, 0.08], speed: 0.45, phase: 0.2 },
      { position: [-2.6, -1.3, -9.2], rotation: [-0.15, 0.7, -0.1], scale: [0.42, 1.4, 0.07], speed: 0.55, phase: 1.4 },
      { position: [3.6, 1.4, -8.5], rotation: [0.1, -0.5, 0.22], scale: [0.48, 1.75, 0.08], speed: 0.38, phase: 2.3 },
      { position: [4.4, -0.9, -10.8], rotation: [-0.2, -0.35, -0.12], scale: [0.65, 2.4, 0.09], speed: 0.32, phase: 3.1 },
      { position: [-3.5, 1.8, -12.6], rotation: [0.3, 0.2, 0.4], scale: [0.38, 1.25, 0.06], speed: 0.62, phase: 4.0 },
      { position: [2.2, -1.6, -13.2], rotation: [-0.25, 0.6, 0.18], scale: [0.5, 1.5, 0.07], speed: 0.48, phase: 5.1 },
    ];
    return isMobile ? items.slice(0, 3) : items;
  }, [isMobile]);

  const books = useMemo<FloatingBookData[]>(() => {
    const items: FloatingBookData[] = [
      {
        position: [-2.15, 1.15, -9.6],
        rotation: [0.22, 0.45, -0.12],
        color: '#c8b6ff',
        inscription: 'Folio I · Foundations in Computer Science & AI',
        phase: 0.3,
      },
      {
        position: [1.95, 0.95, -10.4],
        rotation: [-0.15, -0.52, 0.14],
        color: '#f2bfd8',
        inscription: 'Folio II · Creative Code & Interactive WebGL',
        phase: 1.8,
      },
      {
        position: [-1.75, -0.45, -11.4],
        rotation: [0.18, 0.32, 0.08],
        color: goldColor,
        inscription: 'Folio III · Hackathon Prototypes & Curious Questions',
        phase: 3.1,
      },
    ];
    return isMobile ? items.slice(0, 2) : items;
  }, [isMobile, goldColor]);

  useFrame(({ clock, pointer, camera }) => {
    if (Math.abs(-10.5 - camera.position.z) > 26) return;
    if (reducedMotion) return;
    const t = clock.elapsedTime;

    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        pointer.x * 0.06,
        0.04
      );
    }
    if (archARef.current) {
      archARef.current.rotation.z = Math.sin(t * 0.18) * 0.08 + 0.35;
    }
    if (archBRef.current) {
      archBRef.current.rotation.z = Math.cos(t * 0.14) * 0.07 - 0.42;
    }
    if (runeRingRef.current) {
      runeRingRef.current.rotation.z = t * 0.12;
    }

    for (let i = 0; i < shards.length; i++) {
      const m = shardRefs.current[i];
      if (!m) continue;
      const s = shards[i];
      m.position.y = s.position[1] + Math.sin(t * s.speed + s.phase) * 0.22;
      m.rotation.y = s.rotation[1] + Math.sin(t * 0.22 + s.phase) * 0.12;
    }

    for (let i = 0; i < books.length; i++) {
      const b = bookRefs.current[i];
      if (!b) continue;
      const spec = books[i];
      b.position.y = spec.position[1] + Math.sin(t * 0.9 + spec.phase) * 0.12;
      b.rotation.y = spec.rotation[1] + Math.sin(t * 0.45 + spec.phase) * 0.14;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Floating glass monolith plates */}
      {shards.map((s, i) => (
        <mesh
          key={i}
          ref={(el) => {
            shardRefs.current[i] = el;
          }}
          position={s.position}
          rotation={s.rotation}
          scale={s.scale}
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshPhysicalMaterial
            color="#201538"
            emissive="#4a2e7d"
            emissiveIntensity={0.28}
            roughness={0.08}
            metalness={0.22}
            transparent
            opacity={0.44}
            clearcoat={1}
            clearcoatRoughness={0.05}
          />
        </mesh>
      ))}

      {/* Floating Enchanted Books */}
      {books.map((book, idx) => {
        const isHovered = hoveredBookIdx === idx;
        return (
          <group
            key={`lib-book-${idx}`}
            ref={(el) => {
              bookRefs.current[idx] = el;
            }}
            position={book.position}
            rotation={book.rotation}
            scale={isHovered ? 1.15 : 1}
            onPointerOver={(e: ThreeEvent<PointerEvent>) => {
              e.stopPropagation();
              setHoveredBookIdx(idx);
              document.body.style.cursor = 'pointer';
              onHoverChange?.(`${book.inscription} · Click to read`);
            }}
            onPointerOut={() => {
              setHoveredBookIdx(null);
              document.body.style.cursor = 'auto';
              onHoverChange?.(null);
            }}
            onClick={(e: ThreeEvent<MouseEvent>) => {
              e.stopPropagation();
              onBookInspect?.(book.inscription);
            }}
          >
            {/* Left & Right open covers */}
            <mesh position={[-0.17, 0, 0]} rotation={[0, 0.25, 0]}>
              <boxGeometry args={[0.32, 0.44, 0.025]} />
              <meshPhysicalMaterial
                color="#261742"
                emissive={book.color}
                emissiveIntensity={isHovered ? 0.9 : 0.35}
                roughness={0.2}
                metalness={0.35}
              />
            </mesh>
            <mesh position={[0.17, 0, 0]} rotation={[0, -0.25, 0]}>
              <boxGeometry args={[0.32, 0.44, 0.025]} />
              <meshPhysicalMaterial
                color="#261742"
                emissive={book.color}
                emissiveIntensity={isHovered ? 0.9 : 0.35}
                roughness={0.2}
                metalness={0.35}
              />
            </mesh>
            {/* Luminous parchment pages */}
            <mesh position={[-0.16, 0, 0.02]} rotation={[0, 0.22, 0]}>
              <boxGeometry args={[0.28, 0.4, 0.015]} />
              <meshStandardMaterial color="#faf7ff" emissive={goldColor} emissiveIntensity={0.45} />
            </mesh>
            <mesh position={[0.16, 0, 0.02]} rotation={[0, -0.22, 0]}>
              <boxGeometry args={[0.28, 0.4, 0.015]} />
              <meshStandardMaterial color="#faf7ff" emissive={goldColor} emissiveIntensity={0.45} />
            </mesh>
          </group>
        );
      })}

      {/* Glowing celestial inscription ring */}
      <mesh ref={runeRingRef} position={[-0.9, 0.25, -10.5]} rotation={[0.25, 0.15, 0]}>
        <torusGeometry args={[2.55, 0.008, 6, 96]} />
        <meshBasicMaterial color={goldColor} transparent opacity={0.24} />
      </mesh>

      {/* Celestial architectural arches */}
      <mesh ref={archARef} position={[-1.4, -0.2, -9.8]} rotation={[0.45, 0.2, 0.35]}>
        <torusGeometry args={[3.6, 0.012, 8, 120, Math.PI * 1.35]} />
        <meshBasicMaterial color={accentColor} transparent opacity={0.28} />
      </mesh>
      <mesh ref={archBRef} position={[1.6, 0.4, -12.4]} rotation={[-0.35, -0.25, -0.42]}>
        <torusGeometry args={[4.4, 0.01, 8, 120, Math.PI * 1.15]} />
        <meshBasicMaterial color="#f2bfd8" transparent opacity={0.22} />
      </mesh>
    </group>
  );
}

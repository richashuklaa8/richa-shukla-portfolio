import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { ENCHANTED_RELICS, type EnchantedRelic } from '../../data/discoveries';
import { createRadialGlowTexture } from '../../utils/webgl';

interface InteractiveMagicalObjectsProps {
  discoveredIds: string[];
  reducedMotion: boolean;
  onDiscoverRelic: (relic: EnchantedRelic) => void;
  onHoverChange?: (label: string | null) => void;
}

/**
 * Animated iridescent 3D butterfly (used both for the Prism Butterfly relic and ambient Sanctuary butterflies)
 */
function FairyButterfly({
  color,
  accentColor,
  scale = 1,
  flutterSpeed = 8.5,
  reducedMotion,
}: {
  color: string;
  accentColor: string;
  scale?: number;
  flutterSpeed?: number;
  reducedMotion: boolean;
}) {
  const leftWingRef = useRef<THREE.Mesh>(null);
  const rightWingRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const flap = Math.sin(clock.elapsedTime * flutterSpeed) * 0.72 + 0.2;
    if (leftWingRef.current) leftWingRef.current.rotation.y = flap;
    if (rightWingRef.current) rightWingRef.current.rotation.y = -flap;
  });

  return (
    <group scale={scale}>
      {/* Slender luminous body */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <capsuleGeometry args={[0.016, 0.12, 4, 6]} />
        <meshStandardMaterial color="#faf7ff" emissive={accentColor} emissiveIntensity={1.1} />
      </mesh>
      {/* Left wing */}
      <mesh ref={leftWingRef} position={[-0.02, 0.01, 0]} rotation={[0.2, 0.4, 0]}>
        <circleGeometry args={[0.14, 6]} />
        <meshPhysicalMaterial
          color={color}
          emissive={accentColor}
          emissiveIntensity={0.85}
          transparent
          opacity={0.78}
          side={THREE.DoubleSide}
          roughness={0.15}
          clearcoat={1}
        />
      </mesh>
      {/* Right wing */}
      <mesh ref={rightWingRef} position={[0.02, 0.01, 0]} rotation={[0.2, -0.4, 0]}>
        <circleGeometry args={[0.14, 6]} />
        <meshPhysicalMaterial
          color={color}
          emissive={accentColor}
          emissiveIntensity={0.85}
          transparent
          opacity={0.78}
          side={THREE.DoubleSide}
          roughness={0.15}
          clearcoat={1}
        />
      </mesh>
    </group>
  );
}

function RelicMesh({
  relic,
  discovered,
  hovered,
  reducedMotion,
  glowTexture,
}: {
  relic: EnchantedRelic;
  discovered: boolean;
  hovered: boolean;
  reducedMotion: boolean;
  glowTexture: THREE.Texture;
}) {
  const emissiveBoost = discovered ? 1.55 : hovered ? 1.35 : 0.75;

  switch (relic.kind) {
    case 'orb':
      return (
        <group>
          <mesh>
            <sphereGeometry args={[0.14, 18, 18]} />
            <meshPhysicalMaterial
              color={relic.color}
              emissive={relic.accentColor}
              emissiveIntensity={emissiveBoost}
              roughness={0.08}
              metalness={0.15}
              clearcoat={1}
              transparent
              opacity={0.88}
            />
          </mesh>
          <sprite scale={[0.72, 0.72, 1]}>
            <spriteMaterial map={glowTexture} color={relic.accentColor} transparent opacity={0.48} blending={THREE.AdditiveBlending} depthWrite={false} />
          </sprite>
        </group>
      );

    case 'door':
      return (
        <group rotation={[0, -0.35, 0]}>
          {/* Carved enchanted archway frame */}
          <mesh position={[0, 0.22, 0]}>
            <torusGeometry args={[0.24, 0.032, 8, 28, Math.PI]} />
            <meshStandardMaterial color="#3c265a" emissive={relic.color} emissiveIntensity={emissiveBoost * 0.6} metalness={0.5} roughness={0.35} />
          </mesh>
          {/* Wooden-celestial door panel */}
          <mesh position={[0, 0.14, -0.01]}>
            <boxGeometry args={[0.42, 0.48, 0.05]} />
            <meshStandardMaterial color="#1f1234" emissive={relic.accentColor} emissiveIntensity={discovered ? 0.95 : hovered ? 0.65 : 0.25} roughness={0.5} />
          </mesh>
          {/* Glowing keyhole rune */}
          <mesh position={[0.1, 0.12, 0.025]}>
            <octahedronGeometry args={[0.04, 0]} />
            <meshBasicMaterial color={relic.color} />
          </mesh>
        </group>
      );

    case 'key':
      return (
        <group rotation={[0.25, 0.3, 0.45]}>
          <mesh position={[0, 0.16, 0]}>
            <torusGeometry args={[0.1, 0.02, 8, 24]} />
            <meshStandardMaterial color={relic.color} emissive={relic.color} emissiveIntensity={emissiveBoost} metalness={0.75} roughness={0.18} />
          </mesh>
          <mesh position={[0, -0.05, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 0.3, 8]} />
            <meshStandardMaterial color={relic.color} emissive={relic.accentColor} emissiveIntensity={emissiveBoost} metalness={0.75} roughness={0.2} />
          </mesh>
          <mesh position={[0.06, -0.15, 0]}>
            <boxGeometry args={[0.1, 0.04, 0.02]} />
            <meshStandardMaterial color={relic.color} emissive={relic.color} emissiveIntensity={emissiveBoost} />
          </mesh>
        </group>
      );

    case 'leaf':
      return (
        <group rotation={[0.4, 0.2, 0.35]}>
          <mesh scale={[0.75, 1.45, 0.18]}>
            <octahedronGeometry args={[0.16, 1]} />
            <meshPhysicalMaterial
              color={relic.color}
              emissive={relic.accentColor}
              emissiveIntensity={emissiveBoost}
              transparent
              opacity={0.82}
              roughness={0.14}
              clearcoat={1}
            />
          </mesh>
        </group>
      );

    case 'butterfly':
      return (
        <FairyButterfly
          color={relic.color}
          accentColor={relic.accentColor}
          scale={1.25}
          flutterSpeed={hovered ? 14 : 9}
          reducedMotion={reducedMotion}
        />
      );

    case 'crystal':
      return (
        <mesh rotation={[0.15, 0.4, 0.1]}>
          <octahedronGeometry args={[0.18, 0]} />
          <meshPhysicalMaterial
            color={relic.color}
            emissive={relic.accentColor}
            emissiveIntensity={emissiveBoost}
            transparent
            opacity={0.84}
            roughness={0.08}
            clearcoat={1}
          />
        </mesh>
      );

    case 'spirit':
    case 'mushroom':
    default:
      return (
        <group>
          <mesh>
            <icosahedronGeometry args={[0.11, 1]} />
            <meshStandardMaterial color={relic.color} emissive={relic.accentColor} emissiveIntensity={emissiveBoost * 1.2} />
          </mesh>
          <sprite scale={[0.76, 0.76, 1]}>
            <spriteMaterial map={glowTexture} color={relic.color} transparent opacity={0.62} blending={THREE.AdditiveBlending} depthWrite={false} />
          </sprite>
        </group>
      );
  }
}

export default function InteractiveMagicalObjects({
  discoveredIds,
  reducedMotion,
  onDiscoverRelic,
  onHoverChange,
}: InteractiveMagicalObjectsProps) {
  const relicRefs = useRef<(THREE.Group | null)[]>([]);
  const ambientButterflyARef = useRef<THREE.Group>(null);
  const ambientButterflyBRef = useRef<THREE.Group>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const glowTexture = useMemo(() => createRadialGlowTexture(96), []);
  useEffect(() => () => glowTexture.dispose(), [glowTexture]);

  useFrame(({ clock, camera }) => {
    const t = reducedMotion ? 0 : clock.elapsedTime;

    for (let i = 0; i < ENCHANTED_RELICS.length; i++) {
      const relic = ENCHANTED_RELICS[i];
      const g = relicRefs.current[i];
      if (!g) continue;
      if (Math.abs(relic.position[2] - camera.position.z) > 26) {
        g.visible = false;
        continue;
      }
      g.visible = true;

      if (relic.kind === 'door') {
        g.position.set(...relic.position);
      } else {
        g.position.set(
          relic.position[0] + (relic.kind === 'butterfly' ? Math.sin(t * 1.1) * 0.35 : 0),
          relic.position[1] + Math.sin(t * 1.45 + i * 1.3) * 0.11,
          relic.position[2] + (relic.kind === 'butterfly' ? Math.cos(t * 0.9) * 0.25 : 0)
        );
        g.rotation.y = t * (relic.kind === 'butterfly' ? 0.35 : 0.55) + i;
      }
    }

    // Ambient sanctuary butterflies fluttering gracefully
    if (ambientButterflyARef.current && !reducedMotion) {
      if (Math.abs(camera.position.z - 0) < 18) {
        ambientButterflyARef.current.visible = true;
        ambientButterflyARef.current.position.set(
          -0.4 + Math.sin(t * 0.65) * 1.1,
          0.65 + Math.sin(t * 1.35) * 0.28,
          1.4 + Math.cos(t * 0.72) * 0.65
        );
        ambientButterflyARef.current.rotation.y = Math.cos(t * 0.65) * 0.85;
      } else {
        ambientButterflyARef.current.visible = false;
      }
    }

    if (ambientButterflyBRef.current && !reducedMotion) {
      if (Math.abs(camera.position.z - -18) < 18) {
        ambientButterflyBRef.current.visible = true;
        ambientButterflyBRef.current.position.set(
          2.1 + Math.cos(t * 0.58) * 0.9,
          0.45 + Math.sin(t * 1.2) * 0.25,
          -17.8 + Math.sin(t * 0.7) * 0.8
        );
        ambientButterflyBRef.current.rotation.y = -Math.sin(t * 0.58) * 0.9;
      } else {
        ambientButterflyBRef.current.visible = false;
      }
    }
  });

  return (
    <group>
      {ENCHANTED_RELICS.map((relic, i) => {
        const discovered = discoveredIds.includes(relic.id);
        const hovered = hoveredId === relic.id;
        return (
          <group
            key={relic.id}
            ref={(el) => {
              relicRefs.current[i] = el;
            }}
            position={relic.position}
            scale={hovered ? 1.18 : 1}
            onPointerOver={(e: ThreeEvent<PointerEvent>) => {
              e.stopPropagation();
              setHoveredId(relic.id);
              document.body.style.cursor = 'pointer';
              onHoverChange?.(
                discovered
                  ? `${relic.name} (Discovered) · Click to inspect`
                  : `✧ Hidden Relic: ${relic.name} · Click to discover`
              );
            }}
            onPointerOut={() => {
              setHoveredId(null);
              document.body.style.cursor = 'auto';
              onHoverChange?.(null);
            }}
            onClick={(e: ThreeEvent<MouseEvent>) => {
              e.stopPropagation();
              onDiscoverRelic(relic);
            }}
          >
            <RelicMesh
              relic={relic}
              discovered={discovered}
              hovered={hovered}
              reducedMotion={reducedMotion}
              glowTexture={glowTexture}
            />
            {/* Delicate discovery halo ring */}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.28, 0.004, 6, 36]} />
              <meshBasicMaterial
                color={discovered ? '#f4d8b8' : relic.accentColor}
                transparent
                opacity={hovered ? 0.8 : discovered ? 0.45 : 0.22}
              />
            </mesh>
          </group>
        );
      })}

      {/* Ambient fluttering butterflies */}
      <group ref={ambientButterflyARef} position={[-0.4, 0.65, 1.4]}>
        <FairyButterfly color="#d8c6ff" accentColor="#f2bfd8" scale={0.78} reducedMotion={reducedMotion} />
      </group>
      <group ref={ambientButterflyBRef} position={[2.1, 0.45, -17.8]}>
        <FairyButterfly color="#f4d8b8" accentColor="#c8b6ff" scale={0.74} flutterSpeed={9.8} reducedMotion={reducedMotion} />
      </group>
    </group>
  );
}

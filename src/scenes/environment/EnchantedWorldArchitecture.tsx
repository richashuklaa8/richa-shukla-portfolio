import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { SectionId } from '../../data/portfolio';
import { createRadialGlowTexture } from '../../utils/webgl';

interface EnchantedWorldArchitectureProps {
  reducedMotion: boolean;
  isMobile: boolean;
  waterfallCount: number;
  primaryColor: string;
  secondaryColor: string;
  goldColor: string;
  onPortalClick: (realmId: SectionId, realmLabel: string) => void;
  onCrystalClick: (label: string) => void;
  onHoverChange?: (label: string | null) => void;
}

/**
 * Floating Botanical Island Pad with faceted crystalline underside
 */
function FloatingIsland({
  position,
  radius = 3.2,
  depth = 1.65,
  primaryColor,
  secondaryColor,
}: {
  position: [number, number, number];
  radius?: number;
  depth?: number;
  primaryColor: string;
  secondaryColor: string;
}) {
  return (
    <group position={position}>
      {/* Mossy midnight-plum garden terrace */}
      <mesh position={[0, 0, 0]} scale={[1, 0.22, 0.85]}>
        <cylinderGeometry args={[radius, radius * 0.92, 0.65, 18]} />
        <meshStandardMaterial
          color="#160f2b"
          emissive="#2b1a4d"
          emissiveIntensity={0.32}
          roughness={0.85}
          metalness={0.12}
        />
      </mesh>
      {/* Subtle luminous moss rim */}
      <mesh position={[0, 0.08, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.85, 1]}>
        <torusGeometry args={[radius * 0.94, 0.025, 6, 48]} />
        <meshBasicMaterial color={primaryColor} transparent opacity={0.28} />
      </mesh>
      {/* Faceted crystal underside */}
      <mesh position={[0, -depth * 0.55, 0]} rotation={[Math.PI, 0.4, 0]} scale={[1, 1, 0.85]}>
        <coneGeometry args={[radius * 0.9, depth, 7]} />
        <meshPhysicalMaterial
          color="#120b24"
          emissive={secondaryColor}
          emissiveIntensity={0.12}
          roughness={0.45}
          metalness={0.3}
          flatShading
        />
      </mesh>
    </group>
  );
}

/**
 * Giant Luminous Willow Tree with sculpted trunk, glowing boughs & canopy mist
 */
function GiantLuminousTree({
  position,
  scale = 1,
  primaryColor,
  secondaryColor,
  goldColor,
  glowTexture,
  reducedMotion,
}: {
  position: [number, number, number];
  scale?: number;
  primaryColor: string;
  secondaryColor: string;
  goldColor: string;
  glowTexture: THREE.Texture;
  reducedMotion: boolean;
}) {
  const canopyRef = useRef<THREE.Group>(null);

  const { trunkGeo, boughA, boughB, boughC } = useMemo(() => {
    const trunk = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(-0.18, 1.2, 0.08),
        new THREE.Vector3(0.12, 2.55, -0.06),
        new THREE.Vector3(-0.08, 3.7, 0.05),
      ]),
      24,
      0.24,
      8,
      false
    );
    const bA = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.05, 2.3, 0),
        new THREE.Vector3(-0.95, 3.05, 0.45),
        new THREE.Vector3(-1.85, 3.45, 0.62),
      ]),
      14,
      0.085,
      6,
      false
    );
    const bB = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.06, 2.6, -0.02),
        new THREE.Vector3(0.95, 3.35, -0.35),
        new THREE.Vector3(1.75, 3.7, -0.45),
      ]),
      14,
      0.08,
      6,
      false
    );
    const bC = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.04, 3.1, 0.02),
        new THREE.Vector3(-0.25, 3.9, -0.85),
        new THREE.Vector3(-0.45, 4.35, -1.45),
      ]),
      12,
      0.068,
      6,
      false
    );
    return { trunkGeo: trunk, boughA: bA, boughB: bB, boughC: bC };
  }, []);

  useEffect(() => {
    return () => {
      trunkGeo.dispose();
      boughA.dispose();
      boughB.dispose();
      boughC.dispose();
    };
  }, [trunkGeo, boughA, boughB, boughC]);

  useFrame(({ clock, camera }) => {
    if (!canopyRef.current || reducedMotion) return;
    if (Math.abs(position[2] - camera.position.z) > 28) return;
    const t = clock.elapsedTime;
    canopyRef.current.rotation.y = Math.sin(t * 0.24) * 0.035;
  });

  const canopyPuffs: { pos: [number, number, number]; r: number; col: string }[] = [
    { pos: [-1.45, 3.55, 0.45], r: 1.05, col: primaryColor },
    { pos: [0.05, 4.15, -0.15], r: 1.32, col: secondaryColor },
    { pos: [1.45, 3.7, -0.35], r: 0.98, col: primaryColor },
    { pos: [-0.45, 4.3, -1.15], r: 0.92, col: goldColor },
  ];

  return (
    <group position={position} scale={scale}>
      <mesh geometry={trunkGeo}>
        <meshStandardMaterial
          color="#1e1333"
          emissive="#4a2e7d"
          emissiveIntensity={0.28}
          roughness={0.85}
        />
      </mesh>
      <mesh geometry={boughA}>
        <meshStandardMaterial color="#23163b" emissive="#583b92" emissiveIntensity={0.28} roughness={0.82} />
      </mesh>
      <mesh geometry={boughB}>
        <meshStandardMaterial color="#23163b" emissive="#583b92" emissiveIntensity={0.28} roughness={0.82} />
      </mesh>
      <mesh geometry={boughC}>
        <meshStandardMaterial color="#23163b" emissive="#583b92" emissiveIntensity={0.28} roughness={0.82} />
      </mesh>

      <group ref={canopyRef}>
        {canopyPuffs.map((puff, i) => (
          <group key={i} position={puff.pos}>
            <mesh>
              <icosahedronGeometry args={[puff.r, 1]} />
              <meshPhysicalMaterial
                color="#261745"
                emissive={puff.col}
                emissiveIntensity={0.34}
                transparent
                opacity={0.48}
                roughness={0.5}
              />
            </mesh>
            <sprite scale={[puff.r * 3.1, puff.r * 3.1, 1]}>
              <spriteMaterial
                map={glowTexture}
                color={puff.col}
                transparent
                opacity={0.2}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </sprite>
          </group>
        ))}
      </group>
    </group>
  );
}

/**
 * Interactive Crystal Cluster: faceted quartz crystals that shimmer on hover and pulse on click
 */
function CrystalCluster({
  position,
  color,
  goldColor,
  reducedMotion,
  onClick,
  onHover,
}: {
  position: [number, number, number];
  color: string;
  goldColor: string;
  reducedMotion: boolean;
  onClick: () => void;
  onHover?: (label: string | null) => void;
}) {
  const ref = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const flareRef = useRef(0);

  useFrame(({ clock, camera }, delta) => {
    if (!ref.current) return;
    if (Math.abs(position[2] - camera.position.z) > 26) return;
    const dt = Math.min(delta, 0.05);
    const t = reducedMotion ? 0 : clock.elapsedTime;
    if (flareRef.current > 0) flareRef.current = Math.max(0, flareRef.current - dt * 1.1);
    ref.current.position.y = position[1] + Math.sin(t * 1.3 + position[0]) * 0.04;
    const s = 1 + flareRef.current * 0.16;
    ref.current.scale.setScalar(s);
  });

  const shards = [
    { pos: [0, 0.34, 0] as [number, number, number], rot: [0.06, 0.2, 0.08] as [number, number, number], r: 0.11, h: 0.72 },
    { pos: [-0.14, 0.22, 0.08] as [number, number, number], rot: [0.22, 0.5, -0.35] as [number, number, number], r: 0.08, h: 0.48 },
    { pos: [0.14, 0.2, -0.06] as [number, number, number], rot: [-0.18, -0.3, 0.32] as [number, number, number], r: 0.075, h: 0.44 },
  ];

  return (
    <group
      ref={ref}
      position={position}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
        onHover?.('Starlight Crystal · Click to resonate');
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
        onHover?.(null);
      }}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        flareRef.current = 1;
        onClick();
      }}
    >
      {shards.map((sh, i) => (
        <mesh key={i} position={sh.pos} rotation={sh.rot}>
          <cylinderGeometry args={[0.012, sh.r, sh.h, 6]} />
          <meshPhysicalMaterial
            color="#2b1d4c"
            emissive={i === 1 ? goldColor : color}
            emissiveIntensity={hovered || flareRef.current > 0.1 ? 1.45 : 0.65}
            transparent
            opacity={0.78}
            roughness={0.08}
            metalness={0.25}
            clearcoat={1}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Glowing Realm Portal Archway: marks smooth cinematic transitions between realms
 * and acts as an optional clickable warp gate.
 */
function GlowingPortalArch({
  position,
  targetRealm,
  realmTitle,
  color,
  secondaryColor,
  reducedMotion,
  onPortalClick,
  onHover,
}: {
  position: [number, number, number];
  targetRealm: SectionId;
  realmTitle: string;
  color: string;
  secondaryColor: string;
  reducedMotion: boolean;
  onPortalClick: (id: SectionId, label: string) => void;
  onHover?: (label: string | null) => void;
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame(({ clock, camera }) => {
    if (!ringRef.current || reducedMotion) return;
    if (Math.abs(position[2] - camera.position.z) > 28) return;
    ringRef.current.rotation.z = clock.elapsedTime * 0.28;
  });

  return (
    <group
      position={position}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
        onHover?.(`Portal to ${realmTitle} · Click to enter`);
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
        onHover?.(null);
      }}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        onPortalClick(targetRealm, realmTitle);
      }}
    >
      {/* Outer sculpted arch */}
      <mesh>
        <torusGeometry args={[2.9, 0.025, 8, 72, Math.PI * 1.28]} />
        <meshStandardMaterial
          color="#e7dff0"
          emissive={hovered ? secondaryColor : color}
          emissiveIntensity={hovered ? 1.4 : 0.65}
          metalness={0.65}
          roughness={0.2}
        />
      </mesh>
      {/* Inner rotating filigree rune ring */}
      <mesh ref={ringRef} rotation={[0, 0, 0.4]}>
        <torusGeometry args={[2.68, 0.008, 6, 96]} />
        <meshBasicMaterial color={secondaryColor} transparent opacity={hovered ? 0.55 : 0.2} />
      </mesh>
    </group>
  );
}

/**
 * Cascading waterfall stream of magical light falling off floating islands
 */
function MagicalLightWaterfall({
  position,
  count,
  color,
  reducedMotion,
}: {
  position: [number, number, number];
  count: number;
  color: string;
  reducedMotion: boolean;
}) {
  const pointsRef = useRef<THREE.Points>(null);
  const glowTexture = useMemo(() => createRadialGlowTexture(64), []);
  useEffect(() => () => glowTexture.dispose(), [glowTexture]);

  const seed = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 0.38;
      arr[i * 3 + 1] = -Math.random() * 4.2;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 0.24;
    }
    return arr;
  }, [count]);

  useFrame(({ clock, camera }) => {
    if (!pointsRef.current || reducedMotion) return;
    if (Math.abs(position[2] - camera.position.z) > 26) return;
    const t = clock.elapsedTime;
    const attr = pointsRef.current.geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    for (let i = 0; i < count; i++) {
      const y = -(((i / count) * 4.2 + t * (0.95 + (i % 4) * 0.14)) % 4.2);
      arr[i * 3] = Math.sin(t * 2 + i) * 0.16 + ((i % 7) - 3) * 0.045;
      arr[i * 3 + 1] = y;
      arr[i * 3 + 2] = Math.cos(t * 1.6 + i) * 0.08;
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} position={position}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[seed, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={glowTexture}
        size={0.14}
        color={color}
        transparent
        opacity={0.72}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

/**
 * Distant Celestial Castle & Spire Silhouettes on the horizon
 */
function DistantCelestialCastle({
  primaryColor,
  goldColor,
}: {
  primaryColor: string;
  goldColor: string;
}) {
  const spires = [
    { x: 0, y: 2.8, z: -66, r: 0.75, h: 9.5 },
    { x: -2.4, y: 1.6, z: -67, r: 0.55, h: 7.2 },
    { x: 2.5, y: 1.8, z: -67.5, r: 0.58, h: 7.6 },
    { x: -4.8, y: 0.6, z: -68, r: 0.42, h: 5.5 },
    { x: 4.9, y: 0.8, z: -68, r: 0.44, h: 5.8 },
  ];

  return (
    <group>
      {/* Floating castle base cliff */}
      <mesh position={[0, -2.5, -67]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[7.5, 5.2, 8]} />
        <meshStandardMaterial color="#110922" emissive="#271447" emissiveIntensity={0.28} flatShading />
      </mesh>
      {spires.map((sp, i) => (
        <group key={i} position={[sp.x, sp.y, sp.z]}>
          <mesh>
            <coneGeometry args={[sp.r, sp.h, 6]} />
            <meshStandardMaterial
              color="#150d2b"
              emissive={primaryColor}
              emissiveIntensity={0.16}
              roughness={0.7}
            />
          </mesh>
          <mesh position={[0, sp.h * 0.52, 0]}>
            <sphereGeometry args={[0.12, 8, 8]} />
            <meshBasicMaterial color={i === 0 ? goldColor : primaryColor} />
          </mesh>
        </group>
      ))}
      {/* Suspended luminous arch bridge */}
      <mesh position={[0, 1.4, -66.5]} rotation={[0, 0, 0]}>
        <torusGeometry args={[4.4, 0.04, 6, 48, Math.PI]} />
        <meshBasicMaterial color={primaryColor} transparent opacity={0.22} />
      </mesh>
    </group>
  );
}

export default function EnchantedWorldArchitecture({
  reducedMotion,
  isMobile,
  waterfallCount,
  primaryColor,
  secondaryColor,
  goldColor,
  onPortalClick,
  onCrystalClick,
  onHoverChange,
}: EnchantedWorldArchitectureProps) {
  const glowTexture = useMemo(() => createRadialGlowTexture(96), []);
  useEffect(() => () => glowTexture.dispose(), [glowTexture]);

  return (
    <group>
      {/* Floating Islands anchoring each Realm */}
      <FloatingIsland position={[1.4, -1.65, -0.35]} radius={3.5} depth={1.85} primaryColor={primaryColor} secondaryColor={secondaryColor} />
      <FloatingIsland position={[-0.95, -1.45, -10.5]} radius={3.4} depth={1.7} primaryColor={primaryColor} secondaryColor={secondaryColor} />
      <FloatingIsland position={[1.35, -1.55, -18.2]} radius={3.6} depth={1.8} primaryColor={secondaryColor} secondaryColor={primaryColor} />
      <FloatingIsland position={[0.0, -1.45, -28.8]} radius={3.5} depth={1.75} primaryColor={primaryColor} secondaryColor={goldColor} />
      <FloatingIsland position={[0.2, -1.4, -46.8]} radius={4.0} depth={1.95} primaryColor={primaryColor} secondaryColor={secondaryColor} />

      {/* Giant Luminous Trees */}
      <GiantLuminousTree
        position={[3.55, -1.45, -1.8]}
        scale={isMobile ? 0.72 : 0.92}
        primaryColor={primaryColor}
        secondaryColor={secondaryColor}
        goldColor={goldColor}
        glowTexture={glowTexture}
        reducedMotion={reducedMotion}
      />
      <GiantLuminousTree
        position={[-3.75, -1.35, -28.2]}
        scale={isMobile ? 0.68 : 0.85}
        primaryColor={secondaryColor}
        secondaryColor={primaryColor}
        goldColor={goldColor}
        glowTexture={glowTexture}
        reducedMotion={reducedMotion}
      />

      {/* Streams / Waterfalls of Magical Light */}
      <MagicalLightWaterfall
        position={[-1.4, -1.6, -0.2]}
        count={Math.max(25, Math.floor(waterfallCount * 0.55))}
        color={primaryColor}
        reducedMotion={reducedMotion}
      />
      <MagicalLightWaterfall
        position={[-2.9, -1.4, -11.4]}
        count={Math.max(20, Math.floor(waterfallCount * 0.45))}
        color={secondaryColor}
        reducedMotion={reducedMotion}
      />

      {/* Interactive Crystal Formations */}
      <CrystalCluster
        position={[2.85, -1.4, 0.25]}
        color={primaryColor}
        goldColor={goldColor}
        reducedMotion={reducedMotion}
        onClick={() => onCrystalClick('Sanctuary Quartz resonated with lavender light')}
        onHover={onHoverChange}
      />
      <CrystalCluster
        position={[-2.75, -1.2, -9.1]}
        color={secondaryColor}
        goldColor={goldColor}
        reducedMotion={reducedMotion}
        onClick={() => onCrystalClick('Library Crystal hummed with archived thoughts')}
        onHover={onHoverChange}
      />
      <CrystalCluster
        position={[2.45, -1.25, -45.9]}
        color={primaryColor}
        goldColor={goldColor}
        reducedMotion={reducedMotion}
        onClick={() => onCrystalClick('Moonlit Crystal echoed across the sanctuary pond')}
        onHover={onHoverChange}
      />

      {/* Glowing Realm Gateways / Portals */}
      <GlowingPortalArch
        position={[-0.4, 0.1, -5.8]}
        targetRealm="about"
        realmTitle="The Enchanted Library"
        color={primaryColor}
        secondaryColor={secondaryColor}
        reducedMotion={reducedMotion}
        onPortalClick={onPortalClick}
        onHover={onHoverChange}
      />
      <GlowingPortalArch
        position={[0.6, 0.15, -14.4]}
        targetRealm="projects"
        realmTitle="The Artifact Garden"
        color={secondaryColor}
        secondaryColor={goldColor}
        reducedMotion={reducedMotion}
        onPortalClick={onPortalClick}
        onHover={onHoverChange}
      />
      <GlowingPortalArch
        position={[-0.2, 0.15, -23.6]}
        targetRealm="journey"
        realmTitle="The Starlight Path"
        color={primaryColor}
        secondaryColor={goldColor}
        reducedMotion={reducedMotion}
        onPortalClick={onPortalClick}
        onHover={onHoverChange}
      />
      <GlowingPortalArch
        position={[0.4, 0.2, -33.2]}
        targetRealm="interests"
        realmTitle="The Constellation Observatory"
        color={goldColor}
        secondaryColor={primaryColor}
        reducedMotion={reducedMotion}
        onPortalClick={onPortalClick}
        onHover={onHoverChange}
      />

      {/* Distant Magical Castle & Spires Silhouette */}
      <DistantCelestialCastle primaryColor={primaryColor} goldColor={goldColor} />
    </group>
  );
}

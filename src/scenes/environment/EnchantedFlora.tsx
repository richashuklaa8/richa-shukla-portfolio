import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { createRadialGlowTexture } from '../../utils/webgl';

interface EnchantedFloraProps {
  reducedMotion: boolean;
  density: 'full' | 'balanced' | 'light';
  primaryColor: string;
  secondaryColor: string;
  goldColor: string;
  onFloraInteract?: (title: string) => void;
  onHoverChange?: (label: string | null) => void;
}

/**
 * Moonbloom Lily: gently opens its petals when hovered or approached,
 * and bursts glowing golden pollen on click/tap.
 */
function MoonbloomLily({
  position,
  scale = 1,
  color,
  goldColor,
  glowTexture,
  reducedMotion,
  onInteract,
  onHover,
}: {
  position: [number, number, number];
  scale?: number;
  color: string;
  goldColor: string;
  glowTexture: THREE.Texture;
  reducedMotion: boolean;
  onInteract?: (title: string) => void;
  onHover?: (label: string | null) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const petalRefs = useRef<(THREE.Group | null)[]>([]);
  const sparkleRefs = useRef<(THREE.Sprite | null)[]>([]);
  const [hovered, setHovered] = useState(false);
  const [opened, setOpened] = useState(false);
  const openSmoothRef = useRef(0.15);
  const burstRef = useRef(0);

  useFrame(({ clock, camera }, delta) => {
    if (!groupRef.current) return;
    if (Math.abs(position[2] - camera.position.z) > 26) return;

    const dt = Math.min(delta, 0.05);
    const t = reducedMotion ? 0 : clock.elapsedTime;
    const targetOpen = opened ? 1.0 : hovered ? 0.85 : 0.22;
    openSmoothRef.current = THREE.MathUtils.damp(openSmoothRef.current, targetOpen, 4.5, dt);
    if (burstRef.current > 0) burstRef.current = Math.max(0, burstRef.current - dt * 1.1);

    groupRef.current.rotation.z = Math.sin(t * 0.9 + position[0]) * 0.04;

    for (let i = 0; i < 6; i++) {
      const p = petalRefs.current[i];
      if (!p) continue;
      p.rotation.x = 0.25 + openSmoothRef.current * 0.68 + Math.sin(t * 1.1 + i) * 0.03;
    }

    for (let i = 0; i < 6; i++) {
      const sp = sparkleRefs.current[i];
      if (!sp) continue;
      if (burstRef.current <= 0.01) {
        sp.visible = false;
        continue;
      }
      sp.visible = true;
      const p = 1 - burstRef.current;
      const angle = (i / 6) * Math.PI * 2 + p * 1.2;
      sp.position.set(
        Math.cos(angle) * (0.1 + p * 0.55),
        0.18 + Math.sin(p * Math.PI) * 0.42,
        Math.sin(angle) * (0.1 + p * 0.55)
      );
      const s = 0.14 * (1 - p * 0.6);
      sp.scale.set(s, s, 1);
      (sp.material as THREE.SpriteMaterial).opacity = burstRef.current;
    }
  });

  return (
    <group
      ref={groupRef}
      position={position}
      scale={scale}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
        onHover?.('Moonbloom Lily · Opens gently on touch');
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
        onHover?.(null);
      }}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        setOpened((v) => !v);
        burstRef.current = 1;
        onInteract?.('Moonbloom Lily released shimmering pollen');
      }}
    >
      {/* Stem */}
      <mesh position={[0, -0.24, 0]}>
        <cylinderGeometry args={[0.014, 0.022, 0.5, 6]} />
        <meshStandardMaterial color="#21183c" emissive="#4d3584" emissiveIntensity={0.4} />
      </mesh>
      {/* 6 blooming cup petals */}
      {[0, 1, 2, 3, 4, 5].map((idx) => (
        <group key={idx} rotation={[0, (idx / 6) * Math.PI * 2, 0]}>
          <group
            ref={(el) => {
              petalRefs.current[idx] = el;
            }}
            position={[0, 0, 0.03]}
          >
            <mesh position={[0, 0.16, 0]}>
              <coneGeometry args={[0.085, 0.34, 5]} />
              <meshPhysicalMaterial
                color={color}
                emissive={color}
                emissiveIntensity={hovered || opened ? 0.95 : 0.48}
                transparent
                opacity={0.78}
                roughness={0.2}
                clearcoat={1}
              />
            </mesh>
          </group>
        </group>
      ))}
      {/* Warm golden core */}
      <mesh position={[0, 0.08, 0]}>
        <sphereGeometry args={[0.055, 10, 10]} />
        <meshStandardMaterial color={goldColor} emissive={goldColor} emissiveIntensity={1.6} />
      </mesh>
      {/* Pollen burst sprites */}
      {[0, 1, 2, 3, 4, 5].map((idx) => (
        <sprite
          key={`lily-sp-${idx}`}
          ref={(el) => {
            sparkleRefs.current[idx] = el;
          }}
          visible={false}
        >
          <spriteMaterial
            map={glowTexture}
            color={goldColor}
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
      ))}
    </group>
  );
}

/**
 * Starbell Cluster: hanging bioluminescent bell blossoms that sway smoothly when touched.
 */
function StarbellCluster({
  position,
  color,
  secondary,
  reducedMotion,
  onInteract,
  onHover,
}: {
  position: [number, number, number];
  color: string;
  secondary: string;
  reducedMotion: boolean;
  onInteract?: (title: string) => void;
  onHover?: (label: string | null) => void;
}) {
  const bellRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const swayImpulseRef = useRef(0);

  const stemGeo = useMemo(() => {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.5, 0),
      new THREE.Vector3(0.05, 0.12, 0),
      new THREE.Vector3(0.28, 0.48, 0.04),
      new THREE.Vector3(0.42, 0.36, 0.04),
    ]);
    return new THREE.TubeGeometry(c, 16, 0.014, 6, false);
  }, []);

  useEffect(() => () => stemGeo.dispose(), [stemGeo]);

  useFrame(({ clock, camera }, delta) => {
    if (!bellRef.current) return;
    if (Math.abs(position[2] - camera.position.z) > 26) return;
    const dt = Math.min(delta, 0.05);
    const t = reducedMotion ? 0 : clock.elapsedTime;
    if (swayImpulseRef.current > 0) {
      swayImpulseRef.current = Math.max(0, swayImpulseRef.current - dt * 0.7);
    }
    const swing =
      Math.sin(t * 1.6 + position[0]) * 0.08 +
      Math.sin(t * 7.5) * swayImpulseRef.current * 0.32;
    bellRef.current.rotation.z = swing;
  });

  return (
    <group
      position={position}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        setHovered(true);
        swayImpulseRef.current = Math.max(swayImpulseRef.current, 0.45);
        document.body.style.cursor = 'pointer';
        onHover?.('Starbell Blossom · Tap to ring light chimes');
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
        onHover?.(null);
      }}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        swayImpulseRef.current = 1;
        onInteract?.('Starbell Blossom chimed with soft luminescence');
      }}
    >
      <mesh geometry={stemGeo}>
        <meshStandardMaterial color="#251843" emissive="#5b3e99" emissiveIntensity={0.35} />
      </mesh>
      <group ref={bellRef} position={[0.42, 0.36, 0.04]}>
        <mesh position={[0, -0.14, 0]}>
          <coneGeometry args={[0.14, 0.28, 7, 1, true]} />
          <meshPhysicalMaterial
            color={color}
            emissive={hovered ? secondary : color}
            emissiveIntensity={hovered || swayImpulseRef.current > 0.2 ? 1.15 : 0.58}
            transparent
            opacity={0.78}
            side={THREE.DoubleSide}
            roughness={0.18}
          />
        </mesh>
        <mesh position={[0, -0.22, 0]}>
          <sphereGeometry args={[0.042, 10, 10]} />
          <meshBasicMaterial color="#fff3d6" />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Bioluminescent Mushroom Grove: translucent caps with glowing gills & spore pulse.
 */
function MushroomCluster({
  position,
  color,
  goldColor,
  reducedMotion,
  onInteract,
  onHover,
}: {
  position: [number, number, number];
  color: string;
  goldColor: string;
  reducedMotion: boolean;
  onInteract?: (title: string) => void;
  onHover?: (label: string | null) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const pulseRef = useRef(0);

  const caps = [
    { x: 0, y: 0.28, z: 0, r: 0.22, h: 0.28 },
    { x: -0.22, y: 0.19, z: 0.12, r: 0.14, h: 0.19 },
    { x: 0.2, y: 0.16, z: -0.09, r: 0.12, h: 0.16 },
  ];

  useFrame(({ clock, camera }, delta) => {
    if (!groupRef.current) return;
    if (Math.abs(position[2] - camera.position.z) > 26) return;
    const dt = Math.min(delta, 0.05);
    const t = reducedMotion ? 0 : clock.elapsedTime;
    if (pulseRef.current > 0) pulseRef.current = Math.max(0, pulseRef.current - dt * 1.1);
    const s = 1 + Math.sin(t * 1.5 + position[2]) * 0.03 + pulseRef.current * 0.14;
    groupRef.current.scale.setScalar(s);
  });

  return (
    <group
      ref={groupRef}
      position={position}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
        onHover?.('Glimmercap Grove · Tap to awaken bioluminescence');
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
        onHover?.(null);
      }}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        pulseRef.current = 1;
        onInteract?.('Glimmercap spores pulsed softly in the twilight');
      }}
    >
      {caps.map((c, idx) => (
        <group key={idx} position={[c.x, 0, c.z]}>
          {/* Stem */}
          <mesh position={[0, c.h * 0.5, 0]}>
            <cylinderGeometry args={[c.r * 0.18, c.r * 0.26, c.h, 8]} />
            <meshStandardMaterial color="#e7dff0" emissive="#5d488f" emissiveIntensity={0.45} />
          </mesh>
          {/* Cap dome */}
          <mesh position={[0, c.h, 0]} scale={[1, 0.62, 1]}>
            <sphereGeometry args={[c.r, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
            <meshPhysicalMaterial
              color={color}
              emissive={idx === 0 ? color : goldColor}
              emissiveIntensity={hovered || pulseRef.current > 0.1 ? 1.35 : 0.62}
              transparent
              opacity={0.86}
              roughness={0.18}
              clearcoat={1}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Delicate Glowing Vine with tiny luminous bud lights
 */
function GlowingVine({
  points,
  color,
  goldColor,
}: {
  points: [number, number, number][];
  color: string;
  goldColor: string;
}) {
  const { tubeGeo, buds } = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
    const tube = new THREE.TubeGeometry(curve, 24, 0.011, 5, false);
    const budPts = [0.22, 0.48, 0.72, 0.92].map((u) => curve.getPointAt(u));
    return { tubeGeo: tube, buds: budPts };
  }, [points]);

  useEffect(() => () => tubeGeo.dispose(), [tubeGeo]);

  return (
    <group>
      <mesh geometry={tubeGeo}>
        <meshStandardMaterial color="#22163b" emissive={color} emissiveIntensity={0.42} />
      </mesh>
      {buds.map((pt, i) => (
        <mesh key={i} position={pt}>
          <sphereGeometry args={[0.032, 8, 8]} />
          <meshBasicMaterial color={i % 2 === 0 ? goldColor : color} />
        </mesh>
      ))}
    </group>
  );
}

export default function EnchantedFlora({
  reducedMotion,
  density,
  primaryColor,
  secondaryColor,
  goldColor,
  onFloraInteract,
  onHoverChange,
}: EnchantedFloraProps) {
  const glowTexture = useMemo(() => createRadialGlowTexture(96), []);
  useEffect(() => () => glowTexture.dispose(), [glowTexture]);

  const lilies: { pos: [number, number, number]; scale: number; color: string }[] = [
    { pos: [-1.85, -1.25, 1.15], scale: 0.95, color: primaryColor },
    { pos: [2.75, -1.35, 0.85], scale: 0.82, color: secondaryColor },
    { pos: [-2.15, -1.05, -8.4], scale: 0.9, color: primaryColor },
    { pos: [-2.65, -1.15, -17.6], scale: 0.85, color: secondaryColor },
    { pos: [2.4, -1.12, -19.2], scale: 0.78, color: primaryColor },
    { pos: [-1.55, -1.02, -45.6], scale: 0.92, color: secondaryColor },
    { pos: [1.75, -1.04, -46.2], scale: 0.84, color: primaryColor },
  ];

  const visibleLilies =
    density === 'light' ? lilies.slice(0, 4) : density === 'balanced' ? lilies.slice(0, 5) : lilies;

  const mushrooms: [number, number, number][] = [
    [2.55, -1.42, -0.75],
    [-2.55, -1.22, -10.8],
    [-1.7, -1.18, -26.4],
    [1.85, -0.58, -29.4],
    [-2.1, -1.12, -47.0],
  ];

  const visibleMushrooms = density === 'light' ? mushrooms.slice(0, 3) : mushrooms;

  return (
    <group>
      {visibleLilies.map((item, i) => (
        <MoonbloomLily
          key={`lily-${i}`}
          position={item.pos}
          scale={item.scale}
          color={item.color}
          goldColor={goldColor}
          glowTexture={glowTexture}
          reducedMotion={reducedMotion}
          onInteract={onFloraInteract}
          onHover={onHoverChange}
        />
      ))}

      <StarbellCluster
        position={[-2.25, -0.85, -0.45]}
        color={primaryColor}
        secondary={secondaryColor}
        reducedMotion={reducedMotion}
        onInteract={onFloraInteract}
        onHover={onHoverChange}
      />
      {density !== 'light' && (
        <StarbellCluster
          position={[2.9, -0.95, -17.2]}
          color={secondaryColor}
          secondary={goldColor}
          reducedMotion={reducedMotion}
          onInteract={onFloraInteract}
          onHover={onHoverChange}
        />
      )}

      {visibleMushrooms.map((pos, i) => (
        <MushroomCluster
          key={`mush-${i}`}
          position={pos}
          color={i % 2 === 0 ? primaryColor : secondaryColor}
          goldColor={goldColor}
          reducedMotion={reducedMotion}
          onInteract={onFloraInteract}
          onHover={onHoverChange}
        />
      ))}

      {/* Delicate glowing vines framing Sanctuary & Library */}
      <GlowingVine
        points={[
          [3.15, 2.35, -1.7],
          [2.75, 1.35, -1.4],
          [2.55, 0.35, -1.55],
          [2.72, -0.45, -1.5],
        ]}
        color={primaryColor}
        goldColor={goldColor}
      />
      <GlowingVine
        points={[
          [-2.9, 1.9, -9.4],
          [-2.55, 0.95, -9.6],
          [-2.35, 0.1, -9.5],
          [-2.45, -0.65, -9.7],
        ]}
        color={secondaryColor}
        goldColor={goldColor}
      />
    </group>
  );
}

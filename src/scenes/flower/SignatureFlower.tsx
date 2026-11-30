import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { createSculptedPetalGeometry } from './petalGeometry';
import { createPetalMaterial } from '../../shaders/petalShader';
import { createLightRayMaterial } from '../../shaders/nebulaShader';
import { createRadialGlowTexture } from '../../utils/webgl';

interface SignatureFlowerProps {
  scrollProgressRef: React.MutableRefObject<number>;
  bloomTriggeredCount: number;
  supernovaUnlocked: boolean;
  inspectMode: boolean;
  reducedMotion: boolean;
  stepsU: number;
  stepsV: number;
  primaryColor: string;
  secondaryColor: string;
  goldColor?: string;
  onFlowerClick: () => void;
  onFlowerBloomChange: (bloomed: boolean) => void;
  onFlowerHoverChange: (hovered: boolean) => void;
}

interface PetalSpec {
  id: string;
  layerIndex: number;
  azimuth: number;
  tiltAngle: number;
  rollAngle: number;
  baseRadius: number;
  baseY: number;
  seed: number;
  geometry: THREE.BufferGeometry;
  material: THREE.ShaderMaterial;
}

interface StamenSpec {
  curveGeometry: THREE.TubeGeometry;
  tipPosition: THREE.Vector3;
  phase: number;
  isGold: boolean;
}

const LAYER_CONFIGS = [
  {
    count: 5,
    length: 1.02,
    maxWidth: 0.34,
    cupDepth: 0.16,
    archHeight: 0.22,
    tipCurl: 0.14,
    ribbonTaper: 0.48,
    tiltBase: 0.46,
    radius: 0.09,
    yOffset: 0.08,
    opacity: 0.78,
  },
  {
    count: 7,
    length: 1.56,
    maxWidth: 0.46,
    cupDepth: 0.2,
    archHeight: 0.34,
    tipCurl: 0.32,
    ribbonTaper: 0.62,
    tiltBase: 0.84,
    radius: 0.14,
    yOffset: 0.03,
    opacity: 0.68,
  },
  {
    count: 8,
    length: 2.08,
    maxWidth: 0.52,
    cupDepth: 0.22,
    archHeight: 0.42,
    tipCurl: 0.62,
    ribbonTaper: 0.76,
    tiltBase: 1.16,
    radius: 0.17,
    yOffset: -0.04,
    opacity: 0.58,
  },
  {
    count: 5,
    length: 1.38,
    maxWidth: 0.13,
    cupDepth: 0.06,
    archHeight: 0.26,
    tipCurl: 0.52,
    ribbonTaper: 0.86,
    tiltBase: 1.38,
    radius: 0.15,
    yOffset: -0.11,
    opacity: 0.5,
  },
] as const;

export default function SignatureFlower({
  scrollProgressRef,
  bloomTriggeredCount,
  supernovaUnlocked,
  inspectMode,
  reducedMotion,
  stepsU,
  stepsV,
  primaryColor,
  secondaryColor,
  goldColor = '#f4d8b8',
  onFlowerClick,
  onFlowerBloomChange,
  onFlowerHoverChange,
}: SignatureFlowerProps) {
  const rootRef = useRef<THREE.Group>(null);
  const flowerCrownRef = useRef<THREE.Group>(null);
  const stamenGroupRef = useRef<THREE.Group>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const orbitDustRef = useRef<THREE.Points>(null);
  const risingPollenRef = useRef<THREE.Points>(null);
  const rayGroupRef = useRef<THREE.Group>(null);
  const petalGroupRefs = useRef<(THREE.Group | null)[]>([]);
  const magicSparkleRefs = useRef<(THREE.Sprite | null)[]>([]);
  const cursorTrailRefs = useRef<(THREE.Sprite | null)[]>([]);
  const bloomBurstRefs = useRef<(THREE.Sprite | null)[]>([]);
  const bloomBurstStartRef = useRef(-1);

  const [hovered, setHovered] = useState(false);
  // Begin as a closed bud; the automatic entrance bloom is triggered after the scene mounts.
  const [isBloomed, setIsBloomed] = useState(false);
  const hoverSmoothRef = useRef(0);
  const entryBloomRef = useRef(0.08);
  const pulseRef = useRef(0);
  const lastTriggerRef = useRef(bloomTriggeredCount);
  const pointerWorldVec = useMemo(() => new THREE.Vector3(), []);

  // The flower greets visitors with one automatic bloom after the scene appears.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIsBloomed(true);
      pulseRef.current = 1;
      bloomBurstStartRef.current = -1;
      onFlowerBloomChange(true);
    }, reducedMotion ? 450 : 1250);
    return () => window.clearTimeout(timer);
  }, [onFlowerBloomChange, reducedMotion]);

  // Build multi-layered procedural petals & shader materials
  const petals = useMemo<PetalSpec[]>(() => {
    const list: PetalSpec[] = [];
    LAYER_CONFIGS.forEach((cfg, layerIdx) => {
      for (let i = 0; i < cfg.count; i++) {
        const seed = layerIdx * 13.37 + i * 2.19;
        const jitter = Math.sin(seed * 4.7) * 0.08;
        const azimuth =
          (i / cfg.count) * Math.PI * 2 + layerIdx * 0.43 + jitter * 0.5;

        const geometry = createSculptedPetalGeometry({
          length: cfg.length * (1 + jitter * 0.35),
          maxWidth: cfg.maxWidth * (1 - jitter * 0.2),
          cupDepth: cfg.cupDepth,
          archHeight: cfg.archHeight,
          tipCurl: cfg.tipCurl,
          ribbonTaper: cfg.ribbonTaper,
          asymmetrySeed: seed,
          stepsU,
          stepsV,
        });

        const material = createPetalMaterial({
          layerIndex: layerIdx,
          petalSeed: seed,
          baseColor: layerIdx === 3 ? '#1a112d' : '#2a1c47',
          iridescentColor: primaryColor,
          roseColor: secondaryColor,
          pearlColor: '#faf7ff',
          veinColor: layerIdx === 0 ? goldColor : '#e6d6ff',
          goldColor,
          opacity: cfg.opacity,
        });

        list.push({
          id: `petal-${layerIdx}-${i}`,
          layerIndex: layerIdx,
          azimuth,
          tiltAngle: cfg.tiltBase + jitter * 0.45,
          rollAngle: Math.cos(seed) * 0.12,
          baseRadius: cfg.radius,
          baseY: cfg.yOffset,
          seed,
          geometry,
          material,
        });
      }
    });
    return list;
  }, [stepsU, stepsV, primaryColor, secondaryColor, goldColor]);

  // Dispose petal geometries/materials on rebuild/unmount
  useEffect(() => {
    return () => {
      petals.forEach((p) => {
        p.geometry.dispose();
        p.material.dispose();
      });
    };
  }, [petals]);

  // Build curved golden-pearl luminous filaments
  const stamens = useMemo<StamenSpec[]>(() => {
    const items: StamenSpec[] = [];
    const total = 28;
    const goldenAngle = 2.3999632;

    for (let i = 0; i < total; i++) {
      const a = i * goldenAngle;
      const r0 = 0.04 + (i % 5) * 0.022;
      const r1 = 0.12 + (i % 7) * 0.036;
      const h = 0.32 + (i % 6) * 0.065;

      const p0 = new THREE.Vector3(Math.cos(a) * r0, 0.04, Math.sin(a) * r0);
      const p1 = new THREE.Vector3(
        Math.cos(a + 0.18) * (r0 + (r1 - r0) * 0.55),
        h * 0.58,
        Math.sin(a + 0.18) * (r0 + (r1 - r0) * 0.55)
      );
      const p2 = new THREE.Vector3(Math.cos(a) * r1, h, Math.sin(a) * r1);

      const curve = new THREE.CatmullRomCurve3([p0, p1, p2]);
      const curveGeometry = new THREE.TubeGeometry(curve, 12, 0.0048, 5, false);

      items.push({
        curveGeometry,
        tipPosition: p2,
        phase: i * 0.47,
        isGold: i % 2 === 0,
      });
    }
    return items;
  }, []);

  // Organic curved botanical stem cradling the flower into the sanctuary island
  const stemGeometry = useMemo(() => {
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.05, 0),
      new THREE.Vector3(-0.08, -0.58, -0.04),
      new THREE.Vector3(0.04, -1.18, 0.06),
      new THREE.Vector3(0, -1.72, 0),
    ]);
    return new THREE.TubeGeometry(stemCurve, 22, 0.036, 8, false);
  }, []);

  // Soft golden-lavender light rays emerging around the crown
  const rayMaterial = useMemo(
    () => createLightRayMaterial(goldColor, 0.065),
    [goldColor]
  );

  useEffect(() => {
    return () => {
      stamens.forEach((s) => s.curveGeometry.dispose());
      stemGeometry.dispose();
      rayMaterial.dispose();
    };
  }, [stamens, stemGeometry, rayMaterial]);

  // Orbiting pollen / stardust halo right around the flower crown
  const orbitData = useMemo(() => {
    const count = 160;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.5) * Math.PI * 0.7;
      const radius = 0.65 + Math.random() * 1.95;
      positions[i * 3] = Math.cos(theta) * Math.cos(phi) * radius;
      positions[i * 3 + 1] = Math.sin(phi) * radius * 0.65 + 0.25;
      positions[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * radius;
    }
    return positions;
  }, []);

  // Ascending warm golden pollen released gently from the stamens
  const risingPollenSeed = useMemo(() => {
    const count = 56;
    const base = new Float32Array(count * 3);
    const live = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = i * 2.39996;
      const r = 0.08 + (i % 9) * 0.065;
      base[i * 3] = Math.cos(a) * r;
      base[i * 3 + 1] = (i / count) * 1.9;
      base[i * 3 + 2] = Math.sin(a) * r;
      live[i * 3] = base[i * 3];
      live[i * 3 + 1] = base[i * 3 + 1];
      live[i * 3 + 2] = base[i * 3 + 2];
    }
    return { count, base, live };
  }, []);

  const glowTexture = useMemo(() => createRadialGlowTexture(128), []);
  useEffect(() => () => glowTexture.dispose(), [glowTexture]);

  // Tiny fairy-light motes orbit the petals and brighten when the flower is touched.
  const magicSparkles = useMemo(
    () =>
      Array.from({ length: 30 }, (_, i) => {
        const angle = i * 2.3999632;
        const radius = 1.18 + ((i * 7) % 13) * 0.115;
        return {
          id: i,
          angle,
          radius,
          height: Math.sin(i * 1.73) * 0.78,
          phase: i * 0.83,
          size: 0.075 + (i % 4) * 0.022,
          color: i % 3 === 0 ? '#ffe6bd' : i % 3 === 1 ? '#f5c7e8' : '#d9c9ff',
        };
      }),
    []
  );

  // A small trail of fairy lights follows the pointer while visitors explore the flower.
  const cursorTrail = useMemo(
    () =>
      Array.from({ length: 9 }, (_, i) => ({
        id: i,
        phase: i * 0.72,
        size: 0.045 + (i % 3) * 0.018,
        color: i % 3 === 0 ? '#fff3d5' : i % 3 === 1 ? '#f3c8ec' : '#d8c9ff',
      })),
    []
  );

  // A deterministic ring of tiny starbursts for the magical wand-like bloom.
  const bloomBurst = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => ({
        id: i,
        angle: (i / 42) * Math.PI * 2 + Math.sin(i * 12.7) * 0.12,
        lift: Math.sin(i * 4.17) * 0.72,
        speed: 0.78 + ((i * 7) % 9) * 0.105,
        size: 0.035 + (i % 5) * 0.012,
        color: i % 4 === 0 ? '#fff6d9' : i % 4 === 1 ? '#f8c9e8' : i % 4 === 2 ? '#d9c6ff' : '#ffe4ad',
      })),
    []
  );

  // Trigger bloom pulse whenever the external bloom button is used.
  useEffect(() => {
    if (bloomTriggeredCount !== lastTriggerRef.current) {
      lastTriggerRef.current = bloomTriggeredCount;
      pulseRef.current = 1.0;
      bloomBurstStartRef.current = -1;
    }
  }, [bloomTriggeredCount]);

  useFrame(({ clock, pointer }, delta) => {
    const t = clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    const scrollP = scrollProgressRef.current;

    // Slow initial unfurl on entry
    const targetBloom = isBloomed
      ? (supernovaUnlocked ? 1.18 : 1.0)
      : 0.08;
    entryBloomRef.current = THREE.MathUtils.damp(
      entryBloomRef.current,
      targetBloom,
      reducedMotion ? 12 : 1.25,
      dt
    );

    // Decay click bloom pulse
    if (pulseRef.current > 0.001) {
      pulseRef.current = Math.max(0, pulseRef.current - dt * 0.62);
    }

    hoverSmoothRef.current = THREE.MathUtils.damp(
      hoverSmoothRef.current,
      hovered ? 1 : 0,
      5,
      dt
    );

    // Update shared pointer position in approximate flower world space
    pointerWorldVec.set(pointer.x * 2.4, pointer.y * 1.6, 1.4);

    // Position & transform flower across scroll world (prominent in Hero, ethereal backdrop later)
    if (rootRef.current) {
      const scrollOut = Math.min(scrollP * 3.8, 1);
      const floatBob = reducedMotion ? 0 : Math.sin(t * 0.85) * 0.065;
      const heroShiftX = inspectMode
        ? 0
        : THREE.MathUtils.lerp(1.55, -2.15, scrollOut);
      const heroShiftY = inspectMode
        ? -0.15 + floatBob * 0.5
        : THREE.MathUtils.lerp(-0.12, 1.35, scrollOut) + floatBob;
      const heroShiftZ = inspectMode
        ? 0.65
        : THREE.MathUtils.lerp(0.15, -7.2, scrollOut);

      rootRef.current.position.x = THREE.MathUtils.damp(rootRef.current.position.x, heroShiftX, 3.2, dt);
      rootRef.current.position.y = THREE.MathUtils.damp(rootRef.current.position.y, heroShiftY, 3.2, dt);
      rootRef.current.position.z = THREE.MathUtils.damp(rootRef.current.position.z, heroShiftZ, 3.2, dt);

      const targetScale = inspectMode
        ? 1.18
        : THREE.MathUtils.lerp(0.96, 0.52, scrollOut) *
          (1 + hoverSmoothRef.current * 0.04 + pulseRef.current * 0.055);
      const s = THREE.MathUtils.damp(rootRef.current.scale.x, targetScale, 3.5, dt);
      rootRef.current.scale.setScalar(s);
    }

    if (flowerCrownRef.current && !reducedMotion) {
      const targetRotY = pointer.x * (inspectMode ? 0.45 : 0.28) + t * 0.055;
      const targetRotX = 0.28 - pointer.y * 0.18 + Math.sin(t * 0.35) * 0.04;
      flowerCrownRef.current.rotation.y = THREE.MathUtils.damp(
        flowerCrownRef.current.rotation.y,
        targetRotY,
        3.2,
        dt
      );
      flowerCrownRef.current.rotation.x = THREE.MathUtils.damp(
        flowerCrownRef.current.rotation.x,
        targetRotX,
        3.2,
        dt
      );
      flowerCrownRef.current.rotation.z = Math.sin(t * 0.25) * 0.03;
    }

    // Update individual petal tilts + shader uniforms without allocating
    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      const u = p.material.uniforms;
      u.uTime.value = reducedMotion ? 0 : t;
      u.uBloom.value = entryBloomRef.current;
      u.uPulse.value = pulseRef.current;
      u.uHover.value = hoverSmoothRef.current;
      u.uPointerPos.value.copy(pointerWorldVec);

      const g = petalGroupRefs.current[i];
      if (g) {
        const bloomAngleBoost = (1 - entryBloomRef.current) * -1.28;
        const pulseOpen = pulseRef.current * (0.12 + p.layerIndex * 0.05);
        const breathe = reducedMotion
          ? 0
          : Math.sin(t * 0.72 + p.seed) * 0.034 + Math.cos(t * 0.43 + p.seed * 1.4) * 0.012;
        const pointerProximityTilt =
          hoverSmoothRef.current * 0.075 * Math.sin(p.azimuth + pointer.x * 2.0);
        g.rotation.x =
          p.tiltAngle + bloomAngleBoost + pulseOpen + breathe + pointerProximityTilt;
      }
    }

    if (stamenGroupRef.current && !reducedMotion) {
      stamenGroupRef.current.rotation.y = t * 0.11;
    }

    if (ringARef.current && !reducedMotion) {
      ringARef.current.rotation.z = t * 0.08;
      ringARef.current.rotation.x = 1.08 + Math.sin(t * 0.3) * 0.06;
    }
    if (ringBRef.current && !reducedMotion) {
      ringBRef.current.rotation.z = -t * 0.055;
      ringBRef.current.rotation.y = 0.45 + Math.cos(t * 0.25) * 0.05;
    }
    if (orbitDustRef.current && !reducedMotion) {
      orbitDustRef.current.rotation.y = t * 0.09 + pointer.x * 0.15;
    }

    // Soft light rays shimmer & subtly intensify when bloomed or hovered
    rayMaterial.uniforms.uTime.value = reducedMotion ? 0 : t;
    rayMaterial.uniforms.uOpacity.value =
      (0.035 + entryBloomRef.current * 0.035 + hoverSmoothRef.current * 0.03 + pulseRef.current * 0.04) *
      (supernovaUnlocked ? 1.35 : 1);
    if (rayGroupRef.current && !reducedMotion) {
      rayGroupRef.current.rotation.z = Math.sin(t * 0.16) * 0.06;
    }

    // Gentle ascending golden pollen from flower heart
    if (risingPollenRef.current && !reducedMotion) {
      const attr = risingPollenRef.current.geometry.getAttribute('position') as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      const activeScale = 0.35 + entryBloomRef.current * 0.65;
      for (let i = 0; i < risingPollenSeed.count; i++) {
        const bx = risingPollenSeed.base[i * 3];
        const by = risingPollenSeed.base[i * 3 + 1];
        const bz = risingPollenSeed.base[i * 3 + 2];
        const cycle = ((by + t * (0.18 + (i % 5) * 0.025)) % 1.9);
        const spread = 1 + cycle * (0.45 + hoverSmoothRef.current * 0.25);
        arr[i * 3] = (bx * spread + Math.sin(t * 0.9 + i) * 0.08) * activeScale;
        arr[i * 3 + 1] = 0.12 + cycle;
        arr[i * 3 + 2] = (bz * spread + Math.cos(t * 0.8 + i) * 0.08) * activeScale;
      }
      attr.needsUpdate = true;
    }

    // Magical wand-like burst: stars shoot outward, rise, then dissolve.
    if (bloomBurstStartRef.current < 0 && pulseRef.current > 0.82) {
      bloomBurstStartRef.current = t;
    }
    const burstAge = bloomBurstStartRef.current < 0 ? 99 : t - bloomBurstStartRef.current;
    const burstProgress = THREE.MathUtils.clamp(burstAge / 1.18, 0, 1);
    bloomBurst.forEach((sparkle, i) => {
      const sprite = bloomBurstRefs.current[i];
      if (!sprite) return;
      const travel = burstProgress * sparkle.speed * 2.15;
      const arc = Math.sin(burstProgress * Math.PI) * 0.48;
      sprite.position.set(
        Math.cos(sparkle.angle) * (0.16 + travel),
        0.12 + sparkle.lift * burstProgress + arc,
        Math.sin(sparkle.angle) * (0.16 + travel)
      );
      const fade = burstAge < 0.08 ? burstAge / 0.08 : 1 - burstProgress;
      const twinkle = 0.72 + 0.28 * Math.sin(t * 24 + i * 2.1);
      const size = sparkle.size * (1 + Math.sin(burstProgress * Math.PI) * 2.8) * twinkle;
      sprite.scale.set(size, size, 1);
      (sprite.material as THREE.SpriteMaterial).opacity = Math.max(0, fade) * 0.98;
      sprite.visible = burstAge < 1.2;
    });

    // Floating fairy lights: gentle idle shimmer, brighter orbit on hover and bloom.
    magicSparkles.forEach((sparkle, i) => {
      const sprite = magicSparkleRefs.current[i];
      if (!sprite) return;
      const drift = reducedMotion ? 0 : t * (0.12 + (i % 4) * 0.025);
      const angle = sparkle.angle + drift;
      const float = reducedMotion ? 0 : Math.sin(t * 1.15 + sparkle.phase) * 0.12;
      sprite.position.set(
        Math.cos(angle) * sparkle.radius,
        sparkle.height + float,
        Math.sin(angle) * sparkle.radius
      );
      const twinkle = 0.5 + 0.5 * Math.sin(t * 2.2 + sparkle.phase);
      const energy = 0.34 + twinkle * 0.36 + hoverSmoothRef.current * 0.38 + pulseRef.current * 0.62;
      const size = sparkle.size * (0.72 + twinkle * 0.55 + hoverSmoothRef.current * 0.5 + pulseRef.current * 0.9);
      sprite.scale.set(size, size, 1);
      const material = sprite.material as THREE.SpriteMaterial;
      material.opacity = Math.min(0.98, energy);
    });

    // A tiny cursor-following trail makes the flower feel touch-responsive, not static.
    cursorTrail.forEach((sparkle, i) => {
      const sprite = cursorTrailRefs.current[i];
      if (!sprite) return;
      const lag = i * 0.075;
      const wave = t * 2.8 + sparkle.phase;
      sprite.position.set(
        pointerWorldVec.x + Math.sin(wave) * (0.045 + lag * 0.22),
        pointerWorldVec.y + Math.cos(wave * 0.86) * (0.04 + lag * 0.2),
        1.52 + i * 0.006
      );
      const fade = hoverSmoothRef.current * (1 - i * 0.065);
      const twinkle = 0.72 + Math.sin(t * 10 + sparkle.phase) * 0.28;
      const size = sparkle.size * (0.7 + twinkle * 0.8) * (0.75 + hoverSmoothRef.current * 0.55);
      sprite.scale.set(size, size, 1);
      (sprite.material as THREE.SpriteMaterial).opacity = Math.max(0, fade * twinkle);
      sprite.visible = fade > 0.015;
    });
  });

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(true);
    onFlowerHoverChange(true);
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = () => {
    setHovered(false);
    onFlowerHoverChange(false);
    document.body.style.cursor = 'auto';
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    setIsBloomed((current) => {
      const next = !current;
      onFlowerBloomChange(next);
      return next;
    });
    pulseRef.current = 1;
    bloomBurstStartRef.current = -1;
    onFlowerClick();
  };

  return (
    <group ref={rootRef} position={[1.05, -0.18, 0.2]}>
      {/* Soft celestial sanctuary light rays behind the crown */}
      <group ref={rayGroupRef} position={[0, 1.05, -0.65]}>
        <mesh position={[-0.45, 0, 0]} rotation={[0, 0, -0.24]} material={rayMaterial}>
          <planeGeometry args={[1.65, 4.8]} />
        </mesh>
        <mesh position={[0.35, 0.1, -0.15]} rotation={[0, 0, 0.18]} material={rayMaterial}>
          <planeGeometry args={[1.95, 5.2]} />
        </mesh>
      </group>

      {/* Luminous botanical stem & pearl sepal cradle */}
      <group position={[0, -0.14, 0]}>
        <mesh geometry={stemGeometry}>
          <meshStandardMaterial
            color="#261844"
            emissive="#6f4eb8"
            emissiveIntensity={0.45}
            roughness={0.35}
            metalness={0.25}
          />
        </mesh>
        <mesh position={[0, -0.02, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.16, 0.22, 7]} />
          <meshPhysicalMaterial
            color="#211438"
            emissive={primaryColor}
            emissiveIntensity={0.35}
            roughness={0.22}
            metalness={0.35}
            transparent
            opacity={0.82}
          />
        </mesh>
      </group>

      <group
        ref={flowerCrownRef}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      >
        {/* Multi-layered sculptural petals */}
        {petals.map((petal, idx) => (
          <group
            key={petal.id}
            rotation={[0, petal.azimuth, 0]}
          >
            <group
              ref={(el) => {
                petalGroupRefs.current[idx] = el;
              }}
              position={[0, petal.baseY, petal.baseRadius]}
              rotation={[petal.tiltAngle, 0, petal.rollAngle]}
            >
              <mesh geometry={petal.geometry} material={petal.material} />
            </group>
          </group>
        ))}

        {/* Radiant pearlescent celestial core */}
        <mesh position={[0, 0.06, 0]}>
          <icosahedronGeometry args={[0.16, 3]} />
          <meshPhysicalMaterial
            color="#f5effd"
            emissive={supernovaUnlocked ? '#f2bfd8' : '#b794ff'}
            emissiveIntensity={supernovaUnlocked ? 2.1 : 1.35}
            roughness={0.14}
            metalness={0.35}
            clearcoat={1}
          />
        </mesh>

        {/* Soft core glow halo sprite */}
        <sprite position={[0, 0.14, 0]} scale={[2.6, 2.6, 1]}>
          <spriteMaterial
            map={glowTexture}
            color={supernovaUnlocked ? '#f5b8dd' : '#cbb4ff'}
            transparent
            opacity={hovered ? 0.58 : 0.42}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>

        {/* Fine curved luminous filaments & golden-pearl anthers */}
        <group ref={stamenGroupRef}>
          {stamens.map((stamen, i) => (
            <group key={i}>
              <mesh geometry={stamen.curveGeometry}>
                <meshStandardMaterial
                  color={stamen.isGold ? '#f6dfb8' : '#e0d0ff'}
                  emissive={stamen.isGold ? '#e4b87e' : '#a985ff'}
                  emissiveIntensity={1.15}
                  metalness={0.65}
                  roughness={0.2}
                />
              </mesh>
              <mesh position={stamen.tipPosition}>
                <sphereGeometry args={[0.016, 8, 8]} />
                <meshBasicMaterial
                  color={stamen.isGold ? '#fff2d8' : '#f3e7ff'}
                />
              </mesh>
            </group>
          ))}
        </group>

        {/* Ascending warm golden pollen motes */}
        <points ref={risingPollenRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[risingPollenSeed.live, 3]}
            />
          </bufferGeometry>
          <pointsMaterial
            map={glowTexture}
            size={0.072}
            color={goldColor}
            transparent
            opacity={0.82}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            sizeAttenuation
          />
        </points>

        {/* Delicate metallic celestial orbital rings */}
        <mesh ref={ringARef} rotation={[1.08, 0.25, 0.3]}>
          <torusGeometry args={[2.18, 0.0045, 8, 160]} />
          <meshBasicMaterial
            color="#d9c6ff"
            transparent
            opacity={hovered ? 0.58 : 0.36}
          />
        </mesh>
        <mesh ref={ringBRef} rotation={[-0.78, 0.45, -0.2]}>
          <torusGeometry args={[2.46, 0.0032, 8, 160]} />
          <meshBasicMaterial
            color="#f2bfd8"
            transparent
            opacity={hovered ? 0.48 : 0.28}
          />
        </mesh>

        {/* Orbiting stardust motes */}
        <points ref={orbitDustRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[orbitData, 3]}
            />
          </bufferGeometry>
          <pointsMaterial
            map={glowTexture}
            size={0.055}
            color="#efe3ff"
            transparent
            opacity={0.78}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            sizeAttenuation
          />
        </points>

        {/* Enchanted pollen: tiny glowing lights that orbit, twinkle and flare on click */}
        {magicSparkles.map((sparkle, i) => (
          <sprite
            key={`fairy-light-${sparkle.id}`}
            ref={(el) => {
              magicSparkleRefs.current[i] = el;
            }}
            position={[
              Math.cos(sparkle.angle) * sparkle.radius,
              sparkle.height,
              Math.sin(sparkle.angle) * sparkle.radius,
            ]}
            scale={[sparkle.size, sparkle.size, 1]}
          >
            <spriteMaterial
              map={glowTexture}
              color={sparkle.color}
              transparent
              opacity={0.68}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </sprite>
        ))}

        {/* Pointer-following fairy dust: a soft trail appears while hovering over the flower */}
        {cursorTrail.map((sparkle, i) => (
          <sprite
            key={`cursor-fairy-trail-${sparkle.id}`}
            ref={(el) => {
              cursorTrailRefs.current[i] = el;
            }}
            position={[0, 0, 1.52]}
            scale={[sparkle.size, sparkle.size, 1]}
            visible={false}
          >
            <spriteMaterial
              map={glowTexture}
              color={sparkle.color}
              transparent
              opacity={0}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </sprite>
        ))}

        {/* Bloom burst: a visible ring of fairy stars that erupts on every open/close click */}
        {bloomBurst.map((sparkle, i) => (
          <sprite
            key={`bloom-burst-${sparkle.id}`}
            ref={(el) => {
              bloomBurstRefs.current[i] = el;
            }}
            position={[0, 0.12, 0]}
            scale={[0.001, 0.001, 1]}
            visible={false}
          >
            <spriteMaterial
              map={glowTexture}
              color={sparkle.color}
              transparent
              opacity={0}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </sprite>
        ))}
      </group>
    </group>
  );
}

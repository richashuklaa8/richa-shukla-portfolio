import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';
import type { AtmospherePreset, SectionId } from '../data/portfolio';
import type { DeviceQuality } from '../hooks/useDeviceQuality';
import type { EnchantedRelic } from '../data/discoveries';
import type { JourneyMilestone } from '../data/journey';
import { INTERESTS } from '../data/interests';
import { createNebulaMaterial } from '../shaders/nebulaShader';
import SignatureFlower from './flower/SignatureFlower';
import FloatingPetals from './environment/FloatingPetals';
import GlassMonoliths from './environment/GlassMonoliths';
import CelestialDust from './environment/CelestialDust';
import JourneyTrail from './environment/JourneyTrail';
import ContactSanctuary from './environment/ContactSanctuary';
import InteractiveFireflies from './environment/InteractiveFireflies';
import EnchantedFlora from './environment/EnchantedFlora';
import EnchantedWorldArchitecture from './environment/EnchantedWorldArchitecture';
import InteractiveMagicalObjects from './environment/InteractiveMagicalObjects';
import ProjectArtifacts from './artifacts/ProjectArtifacts';
import InterestsConstellation from './constellation/InterestsConstellation';

interface CelestialWorldProps {
  quality: DeviceQuality;
  atmosphere: AtmospherePreset;
  scrollProgressRef: React.MutableRefObject<number>;
  eventSource: HTMLElement | null;
  bloomTriggeredCount: number;
  supernovaUnlocked: boolean;
  inspectMode: boolean;
  activeProjectIndex: number;
  selectedInterestId: string;
  activeMilestoneId: string | null;
  discoveredRelicIds: string[];
  onFlowerClick: () => void;
  onFlowerBloomChange: (bloomed: boolean) => void;
  onFlowerHoverChange: (hovered: boolean) => void;
  onSelectProject: (index: number) => void;
  onSelectInterest: (id: string) => void;
  onSelectMilestone: (milestone: JourneyMilestone) => void;
  onDiscoverRelic: (relic: EnchantedRelic) => void;
  onPortalNavigate: (realmId: SectionId, realmLabel: string) => void;
  onWorldWhisper: (message: string) => void;
  onHoverHintChange: (hint: string | null) => void;
  onFireflySpark: () => void;
}

interface Waypoint {
  p: number;
  pos: [number, number, number];
  look: [number, number, number];
}

const DESKTOP_WAYPOINTS: Waypoint[] = [
  { p: 0.0, pos: [0.0, 0.14, 6.1], look: [0.42, -0.04, 0.0] },
  { p: 0.18, pos: [-0.85, 0.32, -5.2], look: [-0.95, 0.05, -10.5] },
  { p: 0.38, pos: [0.45, 0.25, -13.1], look: [0.85, 0.1, -18.2] },
  { p: 0.58, pos: [-0.35, 0.2, -23.0], look: [0.0, 0.0, -28.8] },
  { p: 0.79, pos: [0.25, 0.15, -31.0], look: [0.65, 0.05, -37.2] },
  { p: 1.0, pos: [0.0, 0.3, -40.2], look: [0.0, 0.1, -46.5] },
];

const MOBILE_WAYPOINTS: Waypoint[] = [
  { p: 0.0, pos: [0.0, -0.15, 7.5], look: [0.0, -0.2, 0.0] },
  { p: 0.18, pos: [0.0, 0.25, -5.2], look: [0.0, 0.0, -10.5] },
  { p: 0.38, pos: [0.0, 0.4, -13.2], look: [0.0, 0.55, -18.5] },
  { p: 0.58, pos: [0.0, 0.2, -23.2], look: [0.0, 0.0, -28.8] },
  { p: 0.79, pos: [0.0, 0.45, -31.5], look: [0.0, 0.55, -37.2] },
  { p: 1.0, pos: [0.0, 0.25, -40.4], look: [0.0, 0.1, -46.5] },
];

function NebulaDome({
  scrollProgressRef,
  atmosphere,
  reducedMotion,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  atmosphere: AtmospherePreset;
  reducedMotion: boolean;
}) {
  const material = useMemo(
    () =>
      createNebulaMaterial({
        obsidian: atmosphere.bgHex,
        plum: '#160d2a',
        cherry: '#200b1d',
        indigo: '#0c0b22',
        accent: atmosphere.primaryLight,
        gold: atmosphere.goldLight,
      }),
    [atmosphere]
  );

  useEffect(() => () => material.dispose(), [material]);

  useFrame(({ clock, camera }) => {
    material.uniforms.uTime.value = reducedMotion ? 0 : clock.elapsedTime;
    material.uniforms.uScroll.value = scrollProgressRef.current;
    // Keep sky dome centered on camera
    if (meshRef.current) {
      meshRef.current.position.copy(camera.position);
    }
  });

  const meshRef = useRef<THREE.Mesh>(null);

  return (
    <mesh ref={meshRef} material={material}>
      <sphereGeometry args={[76, 32, 24]} />
    </mesh>
  );
}

function CameraChoreographer({
  scrollProgressRef,
  inspectMode,
  isMobile,
  reducedMotion,
  selectedInterestId,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  inspectMode: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
  selectedInterestId: string;
}) {
  const desiredPos = useMemo(() => new THREE.Vector3(), []);
  const desiredLook = useMemo(() => new THREE.Vector3(), []);
  const currentLook = useMemo(() => new THREE.Vector3(0.42, -0.04, 0), []);
  const pointerLightRef = useRef<THREE.PointLight>(null);

  useFrame(({ camera, pointer }, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);

    // Update pointer-reactive luminous light
    if (pointerLightRef.current) {
      const targetLx = camera.position.x + pointer.x * 3.8;
      const targetLy = camera.position.y + pointer.y * 2.6 + 0.8;
      const targetLz = camera.position.z - 3.6;
      pointerLightRef.current.position.x = THREE.MathUtils.damp(
        pointerLightRef.current.position.x,
        targetLx,
        5,
        dt
      );
      pointerLightRef.current.position.y = THREE.MathUtils.damp(
        pointerLightRef.current.position.y,
        targetLy,
        5,
        dt
      );
      pointerLightRef.current.position.z = THREE.MathUtils.damp(
        pointerLightRef.current.position.z,
        targetLz,
        5,
        dt
      );
    }

    if (inspectMode) {
      return;
    }

    const waypoints = isMobile ? MOBILE_WAYPOINTS : DESKTOP_WAYPOINTS;
    let w0 = waypoints[0];
    let w1 = waypoints[waypoints.length - 1];
    for (let i = 0; i < waypoints.length - 1; i++) {
      if (p >= waypoints[i].p && p <= waypoints[i + 1].p) {
        w0 = waypoints[i];
        w1 = waypoints[i + 1];
        break;
      }
    }

    const span = Math.max(0.0001, w1.p - w0.p);
    const localT = THREE.MathUtils.clamp((p - w0.p) / span, 0, 1);
    const easedT = localT * localT * (3 - 2 * localT);

    desiredPos.set(
      THREE.MathUtils.lerp(w0.pos[0], w1.pos[0], easedT),
      THREE.MathUtils.lerp(w0.pos[1], w1.pos[1], easedT),
      THREE.MathUtils.lerp(w0.pos[2], w1.pos[2], easedT)
    );
    desiredLook.set(
      THREE.MathUtils.lerp(w0.look[0], w1.look[0], easedT),
      THREE.MathUtils.lerp(w0.look[1], w1.look[1], easedT),
      THREE.MathUtils.lerp(w0.look[2], w1.look[2], easedT)
    );

    // Subtle camera focus shift toward selected Interest star when in Interests realm
    const interestWeight = Math.max(0, 1 - Math.abs(p - 0.79) / 0.14);
    if (interestWeight > 0.01) {
      const node = INTERESTS.find((n) => n.id === selectedInterestId);
      if (node) {
        desiredPos.x += node.constellationPosition[0] * 0.24 * interestWeight;
        desiredPos.y += node.constellationPosition[1] * 0.22 * interestWeight;
        desiredLook.x += node.constellationPosition[0] * 0.42 * interestWeight;
        desiredLook.y += node.constellationPosition[1] * 0.35 * interestWeight;
      }
    }

    // Gentle damped pointer parallax
    if (!reducedMotion && !isMobile) {
      desiredPos.x += pointer.x * 0.32;
      desiredPos.y += pointer.y * 0.2;
    }

    const dampSpeed = reducedMotion ? 12 : 4.2;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredPos.x, dampSpeed, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredPos.y, dampSpeed, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredPos.z, dampSpeed, dt);

    currentLook.x = THREE.MathUtils.damp(currentLook.x, desiredLook.x, dampSpeed, dt);
    currentLook.y = THREE.MathUtils.damp(currentLook.y, desiredLook.y, dampSpeed, dt);
    currentLook.z = THREE.MathUtils.damp(currentLook.z, desiredLook.z, dampSpeed, dt);
    camera.lookAt(currentLook);
  });

  return (
    <pointLight
      ref={pointerLightRef}
      intensity={11}
      distance={14}
      decay={2}
      color="#f5d9ff"
    />
  );
}

export default function CelestialWorld({
  quality,
  atmosphere,
  scrollProgressRef,
  eventSource,
  bloomTriggeredCount,
  supernovaUnlocked,
  inspectMode,
  activeProjectIndex,
  selectedInterestId,
  activeMilestoneId,
  discoveredRelicIds,
  onFlowerClick,
  onFlowerBloomChange,
  onFlowerHoverChange,
  onSelectProject,
  onSelectInterest,
  onSelectMilestone,
  onDiscoverRelic,
  onPortalNavigate,
  onWorldWhisper,
  onHoverHintChange,
  onFireflySpark,
}: CelestialWorldProps) {
  const pixelRatio = typeof window !== 'undefined'
    ? Math.min(window.devicePixelRatio || 1, quality.dpr[1])
    : 1;

  return (
    <div className="world-canvas-shell" aria-hidden="true">
      <Canvas
        dpr={quality.dpr}
        camera={{ position: [0, 0.14, 6.1], fov: quality.isMobile ? 46 : 38, near: 0.1, far: 140 }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.14,
        }}
        eventSource={eventSource ?? undefined}
        eventPrefix="client"
      >
        <color attach="background" args={[atmosphere.bgHex]} />
        <fogExp2 attach="fog" args={[atmosphere.fogHex, 0.048]} />

        {/* Atmospheric Celestial Lighting Rig */}
        <ambientLight intensity={0.52} color="#cbb8f2" />
        <directionalLight position={[4, 6, 5]} intensity={1.38} color={atmosphere.accentLight} />
        <pointLight position={[3.2, 2.6, 3.5]} intensity={18} distance={22} color={atmosphere.primaryLight} />
        <pointLight position={[-3.5, -2.0, 1.5]} intensity={14} distance={20} color="#7c4fc9" />
        <pointLight position={[1.2, 1.5, -15.5]} intensity={18} distance={24} color={atmosphere.secondaryLight} />
        <pointLight position={[0.5, 1.2, -35.0]} intensity={16} distance={26} color={atmosphere.primaryLight} />
        <pointLight position={[0, 1.8, -45.0]} intensity={16} distance={24} color={atmosphere.goldLight} />

        <NebulaDome
          scrollProgressRef={scrollProgressRef}
          atmosphere={atmosphere}
          reducedMotion={quality.reducedMotion}
        />

        <Stars
          radius={54}
          depth={45}
          count={quality.starCount}
          factor={2.4}
          saturation={0.35}
          fade
          speed={quality.reducedMotion ? 0 : 0.3}
        />

        <CameraChoreographer
          scrollProgressRef={scrollProgressRef}
          inspectMode={inspectMode}
          isMobile={quality.isMobile}
          reducedMotion={quality.reducedMotion}
          selectedInterestId={selectedInterestId}
        />

        {inspectMode && (
          <OrbitControls
            target={[0, -0.05, 0.65]}
            enablePan={false}
            minDistance={2.8}
            maxDistance={8.5}
            enableDamping
            dampingFactor={0.06}
          />
        )}

        {/* World Architecture: Floating Islands, Giant Luminous Trees, Portals, Waterfalls, Crystals & Distant Castle */}
        <EnchantedWorldArchitecture
          reducedMotion={quality.reducedMotion}
          isMobile={quality.isMobile}
          waterfallCount={quality.waterfallCount}
          primaryColor={atmosphere.primaryLight}
          secondaryColor={atmosphere.secondaryLight}
          goldColor={atmosphere.goldLight}
          onPortalClick={onPortalNavigate}
          onCrystalClick={onWorldWhisper}
          onHoverChange={onHoverHintChange}
        />

        {/* Living Botanical Flora across the Realms */}
        <EnchantedFlora
          reducedMotion={quality.reducedMotion}
          density={quality.floraDensity}
          primaryColor={atmosphere.primaryLight}
          secondaryColor={atmosphere.secondaryLight}
          goldColor={atmosphere.goldLight}
          onFloraInteract={onWorldWhisper}
          onHoverChange={onHoverHintChange}
        />

        {/* Interactive Wandering Fireflies */}
        <InteractiveFireflies
          count={quality.fireflyCount}
          reducedMotion={quality.reducedMotion}
          primaryColor={atmosphere.primaryLight}
          goldColor={atmosphere.goldLight}
          onFireflySpark={onFireflySpark}
          onHoverChange={onHoverHintChange}
        />

        {/* Discoverable Magical Relics & Butterflies */}
        <InteractiveMagicalObjects
          discoveredIds={discoveredRelicIds}
          reducedMotion={quality.reducedMotion}
          onDiscoverRelic={onDiscoverRelic}
          onHoverChange={onHoverHintChange}
        />

        {/* Zone 0: Signature Living Botanical Sculpture */}
        <SignatureFlower
          scrollProgressRef={scrollProgressRef}
          bloomTriggeredCount={bloomTriggeredCount}
          supernovaUnlocked={supernovaUnlocked}
          inspectMode={inspectMode}
          reducedMotion={quality.reducedMotion}
          stepsU={quality.petalStepsU}
          stepsV={quality.petalStepsV}
          primaryColor={atmosphere.primaryLight}
          secondaryColor={atmosphere.secondaryLight}
          goldColor={atmosphere.goldLight}
          onFlowerClick={onFlowerClick}
          onFlowerBloomChange={onFlowerBloomChange}
          onFlowerHoverChange={onFlowerHoverChange}
        />

        {/* Ambient Floating Translucent Petals & Luminous Dust */}
        <FloatingPetals
          count={quality.floatingPetalCount}
          reducedMotion={quality.reducedMotion}
          tintColor={atmosphere.secondaryLight}
        />
        <CelestialDust
          count={quality.dustCount}
          pixelRatio={pixelRatio}
          reducedMotion={quality.reducedMotion}
          primaryColor={atmosphere.primaryLight}
          secondaryColor={atmosphere.secondaryLight}
        />

        {/* Zone 1: The Enchanted Library (Monoliths, Arches & Floating Books) */}
        <GlassMonoliths
          reducedMotion={quality.reducedMotion}
          isMobile={quality.isMobile}
          accentColor={atmosphere.primaryLight}
          goldColor={atmosphere.goldLight}
          onBookInspect={onWorldWhisper}
          onHoverChange={onHoverHintChange}
        />

        {/* Zone 2: The Artifact Garden (Interactive 3D Project Sculptures) */}
        <ProjectArtifacts
          activeIndex={activeProjectIndex}
          onSelectProject={onSelectProject}
          reducedMotion={quality.reducedMotion}
          isMobile={quality.isMobile}
          onHoverChange={onHoverHintChange}
        />

        {/* Zone 3: The Starlight Path (Interactive Milestone Beacons) */}
        <JourneyTrail
          reducedMotion={quality.reducedMotion}
          primaryColor={atmosphere.primaryLight}
          secondaryColor={atmosphere.secondaryLight}
          goldColor={atmosphere.goldLight}
          activeMilestoneId={activeMilestoneId}
          onSelectMilestone={onSelectMilestone}
          onHoverChange={onHoverHintChange}
        />

        {/* Zone 4: The Constellation Observatory */}
        <InterestsConstellation
          selectedId={selectedInterestId}
          onSelectInterest={onSelectInterest}
          reducedMotion={quality.reducedMotion}
          isMobile={quality.isMobile}
          onHoverChange={onHoverHintChange}
        />

        {/* Zone 5: The Moonlit Sanctuary & Pond */}
        <ContactSanctuary
          reducedMotion={quality.reducedMotion}
          primaryColor={atmosphere.primaryLight}
          secondaryColor={atmosphere.secondaryLight}
          goldColor={atmosphere.goldLight}
          onPondRipple={() =>
            onWorldWhisper('Moonlit ripples echoed softly across the Sanctuary pond')
          }
          onHoverChange={onHoverHintChange}
        />
      </Canvas>
    </div>
  );
}

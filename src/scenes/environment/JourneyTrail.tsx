import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { JOURNEY_MILESTONES, type JourneyMilestone } from '../../data/journey';

interface JourneyTrailProps {
  reducedMotion: boolean;
  primaryColor: string;
  secondaryColor: string;
  goldColor?: string;
  activeMilestoneId?: string | null;
  onSelectMilestone?: (milestone: JourneyMilestone) => void;
  onHoverChange?: (label: string | null) => void;
}

export default function JourneyTrail({
  reducedMotion,
  primaryColor,
  secondaryColor,
  goldColor = '#f4d8b8',
  activeMilestoneId,
  onSelectMilestone,
  onHoverChange,
}: JourneyTrailProps) {
  const nodesRef = useRef<(THREE.Mesh | null)[]>([]);
  const pulseRingRefs = useRef<(THREE.Mesh | null)[]>([]);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const { tubeGeometry, nodePositions } = useMemo(() => {
    const pts = [
      new THREE.Vector3(-2.4, -1.3, -25.0),
      new THREE.Vector3(-1.3, -0.5, -26.8),
      new THREE.Vector3(0.4, 0.1, -28.4),
      new THREE.Vector3(1.5, 0.65, -29.8),
      new THREE.Vector3(0.3, 1.15, -31.4),
    ];
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.TubeGeometry(curve, 64, 0.016, 8, false);
    const nodes = JOURNEY_MILESTONES.map((_, i) =>
      curve.getPointAt(i / Math.max(1, JOURNEY_MILESTONES.length - 1))
    );
    return { tubeGeometry: tube, nodePositions: nodes };
  }, []);

  useEffect(() => () => tubeGeometry.dispose(), [tubeGeometry]);

  useFrame(({ clock, camera }) => {
    if (Math.abs(-28.8 - camera.position.z) > 26) return;
    if (reducedMotion) return;
    const t = clock.elapsedTime;
    for (let i = 0; i < nodePositions.length; i++) {
      const m = nodesRef.current[i];
      const r = pulseRingRefs.current[i];
      const isActive = activeMilestoneId === JOURNEY_MILESTONES[i].id || hoveredIdx === i;
      if (m) {
        const s = (isActive ? 1.38 : 1) + Math.sin(t * 1.8 + i * 0.9) * 0.14;
        m.scale.setScalar(s);
        m.rotation.y = t * 0.55 + i;
      }
      if (r) {
        r.rotation.z = t * 0.45 + i;
        r.rotation.x = Math.sin(t * 0.5 + i) * 0.35;
      }
    }
  });

  return (
    <group>
      {/* Glowing spline Starlight Path */}
      <mesh geometry={tubeGeometry}>
        <meshBasicMaterial color={primaryColor} transparent opacity={0.48} />
      </mesh>

      {/* Milestone celestial beacons + stepping stone pads */}
      {nodePositions.map((pos, i) => {
        const milestone = JOURNEY_MILESTONES[i];
        const isActive = activeMilestoneId === milestone.id || hoveredIdx === i;
        const beaconColor = i % 2 === 0 ? primaryColor : i === 4 ? goldColor : secondaryColor;

        return (
          <group
            key={milestone.id}
            position={pos}
            onPointerOver={(e: ThreeEvent<PointerEvent>) => {
              e.stopPropagation();
              setHoveredIdx(i);
              document.body.style.cursor = 'pointer';
              onHoverChange?.(`${milestone.period} · ${milestone.title}`);
            }}
            onPointerOut={() => {
              setHoveredIdx(null);
              document.body.style.cursor = 'auto';
              onHoverChange?.(null);
            }}
            onClick={(e: ThreeEvent<MouseEvent>) => {
              e.stopPropagation();
              onSelectMilestone?.(milestone);
            }}
          >
            {/* Floating luminous stepping pad */}
            <mesh position={[0, -0.22, 0]}>
              <cylinderGeometry args={[0.26, 0.2, 0.04, 12]} />
              <meshStandardMaterial
                color="#1c1234"
                emissive={beaconColor}
                emissiveIntensity={isActive ? 0.8 : 0.28}
                roughness={0.4}
              />
            </mesh>

            {/* Crystal milestone beacon */}
            <mesh
              ref={(el) => {
                nodesRef.current[i] = el;
              }}
            >
              <octahedronGeometry args={[0.105, 1]} />
              <meshStandardMaterial
                color="#faf7ff"
                emissive={beaconColor}
                emissiveIntensity={isActive ? 2.2 : 1.5}
                roughness={0.18}
                metalness={0.4}
              />
            </mesh>

            <mesh
              ref={(el) => {
                pulseRingRefs.current[i] = el;
              }}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <torusGeometry args={[0.24, 0.006, 6, 48]} />
              <meshBasicMaterial
                color={beaconColor}
                transparent
                opacity={isActive ? 0.85 : 0.45}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { INTERESTS } from '../../data/interests';

interface InterestsConstellationProps {
  selectedId: string;
  onSelectInterest: (id: string) => void;
  reducedMotion: boolean;
  isMobile: boolean;
  onHoverChange?: (label: string | null) => void;
}

export default function InterestsConstellation({
  selectedId,
  onSelectInterest,
  reducedMotion,
  isMobile,
  onHoverChange,
}: InterestsConstellationProps) {
  const groupRef = useRef<THREE.Group>(null);
  const armillaryARef = useRef<THREE.Mesh>(null);
  const armillaryBRef = useRef<THREE.Mesh>(null);
  const nodeRefs = useRef<(THREE.Group | null)[]>([]);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // Build filament line geometry connecting related curiosity stars
  const filamentGeometry = useMemo(() => {
    const pairs = new Set<string>();
    const vertices: number[] = [];
    const lookup = new Map(INTERESTS.map((n) => [n.id, n]));

    INTERESTS.forEach((node) => {
      node.connectedTo.forEach((targetId) => {
        const key = [node.id, targetId].sort().join('::');
        if (pairs.has(key)) return;
        pairs.add(key);
        const target = lookup.get(targetId);
        if (!target) return;
        vertices.push(...node.constellationPosition, ...target.constellationPosition);
      });
    });

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    return geo;
  }, []);

  useEffect(() => () => filamentGeometry.dispose(), [filamentGeometry]);

  useFrame(({ clock, pointer, camera }, delta) => {
    if (Math.abs(-37.2 - camera.position.z) > 28) return;
    const dt = Math.min(delta, 0.05);
    const t = reducedMotion ? 0 : clock.elapsedTime;

    if (groupRef.current && !reducedMotion) {
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        pointer.x * 0.14 + Math.sin(t * 0.14) * 0.06,
        2.5,
        dt
      );
      groupRef.current.rotation.x = THREE.MathUtils.damp(
        groupRef.current.rotation.x,
        -pointer.y * 0.09,
        2.5,
        dt
      );
    }

    if (armillaryARef.current && !reducedMotion) {
      armillaryARef.current.rotation.z = t * 0.065;
    }
    if (armillaryBRef.current && !reducedMotion) {
      armillaryBRef.current.rotation.y = -t * 0.05;
    }

    for (let i = 0; i < INTERESTS.length; i++) {
      const item = INTERESTS[i];
      const g = nodeRefs.current[i];
      if (!g) continue;
      const isSelected = item.id === selectedId;
      const isHovered = item.id === hoveredId;
      const targetScale = isSelected ? 1.55 : isHovered ? 1.25 : 0.92;
      const s = THREE.MathUtils.damp(g.scale.x, targetScale, 5, dt);
      g.scale.setScalar(s);
      if (!reducedMotion) {
        g.rotation.y = t * (isSelected ? 0.65 : 0.25) + i;
      }
    }
  });

  const basePosition: [number, number, number] = isMobile
    ? [0, 0.85, -37.2]
    : [1.15, 0.05, -37.2];

  return (
    <group position={basePosition} scale={isMobile ? 0.66 : 0.92}>
      {/* Constellation Observatory Armillary Frame */}
      <mesh ref={armillaryARef} rotation={[0.45, 0.2, 0]}>
        <torusGeometry args={[3.25, 0.012, 8, 128]} />
        <meshStandardMaterial color="#f4d8b8" emissive="#d8c6ff" emissiveIntensity={0.45} metalness={0.75} roughness={0.22} transparent opacity={0.42} />
      </mesh>
      <mesh ref={armillaryBRef} rotation={[-0.65, 0.5, 0.2]}>
        <torusGeometry args={[3.55, 0.008, 6, 128]} />
        <meshBasicMaterial color="#e7dff0" transparent opacity={0.24} />
      </mesh>

      <group ref={groupRef}>
        {/* Constellation filaments */}
        <lineSegments geometry={filamentGeometry}>
          <lineBasicMaterial color="#c8b6ff" transparent opacity={0.3} />
        </lineSegments>

        {/* Outer orbital meridian */}
        <mesh rotation={[0.5, 0.3, 0]}>
          <torusGeometry args={[2.75, 0.005, 6, 120]} />
          <meshBasicMaterial color="#d9c4ff" transparent opacity={0.18} />
        </mesh>

        {/* Celestial interest nodes */}
        {INTERESTS.map((node, idx) => {
          const isSelected = node.id === selectedId;
          const isHovered = node.id === hoveredId;
          return (
            <group
              key={node.id}
              position={node.constellationPosition}
              ref={(el) => {
                nodeRefs.current[idx] = el;
              }}
              onClick={(e: ThreeEvent<MouseEvent>) => {
                e.stopPropagation();
                onSelectInterest(node.id);
              }}
              onPointerOver={(e: ThreeEvent<PointerEvent>) => {
                e.stopPropagation();
                setHoveredId(node.id);
                document.body.style.cursor = 'pointer';
                onHoverChange?.(`Observatory Star · ${node.name}`);
              }}
              onPointerOut={() => {
                setHoveredId(null);
                document.body.style.cursor = 'auto';
                onHoverChange?.(null);
              }}
            >
              {/* Core gem */}
              <mesh>
                <octahedronGeometry args={[0.14, 1]} />
                <meshStandardMaterial
                  color={node.color}
                  emissive={node.glowColor}
                  emissiveIntensity={isSelected ? 2.1 : isHovered ? 1.4 : 0.85}
                  roughness={0.15}
                  metalness={0.45}
                />
              </mesh>

              {/* Illuminated halo ring when active/hovered */}
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.26, 0.007, 6, 48]} />
                <meshBasicMaterial
                  color={node.color}
                  transparent
                  opacity={isSelected ? 0.9 : isHovered ? 0.6 : 0.25}
                />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}

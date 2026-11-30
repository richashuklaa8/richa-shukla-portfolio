import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createDriftingPetalGeometry } from '../flower/petalGeometry';

interface FloatingPetalsProps {
  count: number;
  reducedMotion: boolean;
  tintColor: string;
}

interface PetalSeed {
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
  speedY: number;
  driftX: number;
  spin: number;
  scale: number;
  phase: number;
}

export default function FloatingPetals({
  count,
  reducedMotion,
  tintColor,
}: FloatingPetalsProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const geometry = useMemo(() => createDriftingPetalGeometry(), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => () => geometry.dispose(), [geometry]);

  const seeds = useMemo<PetalSeed[]>(() => {
    return Array.from({ length: count }, (_, i) => ({
      x: (Math.random() - 0.5) * 18,
      y: (Math.random() - 0.5) * 14,
      z: (Math.random() - 0.5) * 32 - 8,
      rx: Math.random() * Math.PI,
      ry: Math.random() * Math.PI,
      rz: Math.random() * Math.PI,
      speedY: 0.08 + Math.random() * 0.14,
      driftX: (Math.random() - 0.5) * 0.35,
      spin: (Math.random() - 0.5) * 0.45,
      scale: 0.65 + (i % 5) * 0.18,
      phase: Math.random() * Math.PI * 2,
    }));
  }, [count]);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = reducedMotion ? 0 : clock.elapsedTime;

    for (let i = 0; i < seeds.length; i++) {
      const s = seeds[i];
      const yCycle = ((s.y - t * s.speedY + 7) % 14 + 14) % 14 - 7;
      dummy.position.set(
        s.x + Math.sin(t * 0.4 + s.phase) * 0.55 + s.driftX * Math.cos(t * 0.2),
        yCycle,
        s.z + Math.cos(t * 0.3 + s.phase) * 0.4
      );
      dummy.rotation.set(
        s.rx + t * s.spin * 0.6,
        s.ry + t * s.spin,
        s.rz + Math.sin(t * 0.5 + s.phase) * 0.3
      );
      dummy.scale.setScalar(s.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[geometry, undefined, count]}>
      <meshPhysicalMaterial
        color={tintColor}
        emissive="#4c2c72"
        emissiveIntensity={0.45}
        transparent
        opacity={0.42}
        roughness={0.18}
        metalness={0.25}
        clearcoat={1}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </instancedMesh>
  );
}

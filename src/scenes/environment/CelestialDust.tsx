import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createDustMaterial } from '../../shaders/particleShader';
import { createLightRayMaterial } from '../../shaders/nebulaShader';

interface CelestialDustProps {
  count: number;
  pixelRatio: number;
  reducedMotion: boolean;
  primaryColor: string;
  secondaryColor: string;
}

export default function CelestialDust({
  count,
  pixelRatio,
  reducedMotion,
  primaryColor,
  secondaryColor,
}: CelestialDustProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const rayARef = useRef<THREE.Mesh>(null);
  const rayBRef = useRef<THREE.Mesh>(null);

  const { positions, sizes, phases, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const sz = new Float32Array(count);
    const ph = new Float32Array(count);
    const col = new Float32Array(count * 3);

    const palette = [
      new THREE.Color(primaryColor),
      new THREE.Color(secondaryColor),
      new THREE.Color('#faf7ff'),
      new THREE.Color('#e7dff0'),
    ];

    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 26;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 18;
      pos[i * 3 + 2] = -Math.random() * 44 + 4;

      sz[i] = 0.7 + Math.random() * 1.85;
      ph[i] = Math.random() * Math.PI * 2;

      const c = palette[i % palette.length];
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }

    return { positions: pos, sizes: sz, phases: ph, colors: col };
  }, [count, primaryColor, secondaryColor]);

  const material = useMemo(
    () => createDustMaterial(pixelRatio, 0.85),
    [pixelRatio]
  );

  const rayMaterialA = useMemo(
    () => createLightRayMaterial(primaryColor, 0.055),
    [primaryColor]
  );
  const rayMaterialB = useMemo(
    () => createLightRayMaterial(secondaryColor, 0.045),
    [secondaryColor]
  );

  useEffect(() => {
    return () => {
      material.dispose();
      rayMaterialA.dispose();
      rayMaterialB.dispose();
    };
  }, [material, rayMaterialA, rayMaterialB]);

  useFrame(({ clock, pointer, camera }) => {
    const t = reducedMotion ? 0 : clock.elapsedTime;
    material.uniforms.uTime.value = t;
    material.uniforms.uPointerStrength.value = reducedMotion ? 0 : 1;
    material.uniforms.uPointerWorld.value.set(
      camera.position.x + pointer.x * 4.5,
      camera.position.y + pointer.y * 3.0,
      camera.position.z - 5.0
    );

    rayMaterialA.uniforms.uTime.value = t;
    rayMaterialB.uniforms.uTime.value = t + 2.1;

    if (rayARef.current && !reducedMotion) {
      rayARef.current.rotation.z = -0.38 + Math.sin(t * 0.12) * 0.03;
    }
    if (rayBRef.current && !reducedMotion) {
      rayBRef.current.rotation.z = 0.28 + Math.cos(t * 0.1) * 0.025;
    }
  });

  return (
    <group>
      <points ref={pointsRef} material={material}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
          <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
          <bufferAttribute attach="attributes-aColor" args={[colors, 3]} />
        </bufferGeometry>
      </points>

      {/* Soft atmospheric light shafts */}
      <mesh
        ref={rayARef}
        position={[2.5, 3.2, -5.5]}
        rotation={[0, 0, -0.38]}
        material={rayMaterialA}
      >
        <planeGeometry args={[5.5, 16]} />
      </mesh>
      <mesh
        ref={rayBRef}
        position={[-3.2, 2.8, -16.5]}
        rotation={[0, 0, 0.28]}
        material={rayMaterialB}
      >
        <planeGeometry args={[6.5, 18]} />
      </mesh>
    </group>
  );
}

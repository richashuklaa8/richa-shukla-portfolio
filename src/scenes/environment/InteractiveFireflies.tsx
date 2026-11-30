import { useEffect, useMemo, useRef } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { createRadialGlowTexture } from '../../utils/webgl';

interface InteractiveFirefliesProps {
  count: number;
  reducedMotion: boolean;
  primaryColor: string;
  goldColor: string;
  onFireflySpark?: (position: THREE.Vector3) => void;
  onHoverChange?: (label: string | null) => void;
}

interface FireflyAgent {
  anchor: THREE.Vector3;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  phase: number;
  speed: number;
  curious: boolean;
  size: number;
  color: string;
  burstTimer: number;
  scatterVec: THREE.Vector3;
}

interface BurstMote {
  origin: THREE.Vector3;
  dir: THREE.Vector3;
  age: number;
  active: boolean;
  color: string;
}

const BURST_POOL_SIZE = 36;

export default function InteractiveFireflies({
  count,
  reducedMotion,
  primaryColor,
  goldColor,
  onFireflySpark,
  onHoverChange,
}: InteractiveFirefliesProps) {
  const spriteRefs = useRef<(THREE.Sprite | null)[]>([]);
  const hitMeshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const burstSpriteRefs = useRef<(THREE.Sprite | null)[]>([]);
  const pointerWorld = useMemo(() => new THREE.Vector3(), []);
  const tmpVec = useMemo(() => new THREE.Vector3(), []);

  const glowTexture = useMemo(() => createRadialGlowTexture(96), []);
  useEffect(() => () => glowTexture.dispose(), [glowTexture]);

  // Distribute fireflies organically along the 6-realm journey (z = +3 to -49)
  const agents = useMemo<FireflyAgent[]>(() => {
    const zoneAnchorsZ = [1.5, 0.2, -1.8, -8.5, -11.2, -16.5, -19.5, -26.5, -30.0, -35.8, -38.8, -45.2, -47.6];
    const palette = [goldColor, '#ffe9c4', primaryColor, '#f2bfd8', '#faf7ff'];
    return Array.from({ length: count }, (_, i) => {
      const zBase = zoneAnchorsZ[i % zoneAnchorsZ.length];
      const spreadX = ((Math.sin(i * 19.3) * 0.5 + 0.5) - 0.5) * 6.8;
      const spreadY = ((Math.cos(i * 7.7) * 0.5 + 0.5) - 0.42) * 3.4;
      const spreadZ = zBase + Math.sin(i * 3.1) * 1.9;
      const anchor = new THREE.Vector3(spreadX, spreadY, spreadZ);
      return {
        anchor,
        pos: anchor.clone(),
        vel: new THREE.Vector3(),
        phase: i * 1.37,
        speed: 0.45 + (i % 7) * 0.08,
        curious: i % 3 === 0,
        size: 0.16 + (i % 4) * 0.045,
        color: palette[i % palette.length],
        burstTimer: 0,
        scatterVec: new THREE.Vector3(),
      };
    });
  }, [count, primaryColor, goldColor]);

  const burstPool = useMemo<BurstMote[]>(
    () =>
      Array.from({ length: BURST_POOL_SIZE }, (_, i) => ({
        origin: new THREE.Vector3(),
        dir: new THREE.Vector3(
          Math.cos((i / 12) * Math.PI * 2),
          Math.sin(i * 1.7) * 0.6,
          Math.sin((i / 12) * Math.PI * 2)
        ).normalize(),
        age: 99,
        active: false,
        color: i % 2 === 0 ? goldColor : '#f2bfd8',
      })),
    [goldColor]
  );

  const spawnBurst = (center: THREE.Vector3) => {
    let spawned = 0;
    for (let i = 0; i < BURST_POOL_SIZE && spawned < 14; i++) {
      const mote = burstPool[(i + Math.floor(Math.random() * 12)) % BURST_POOL_SIZE];
      const theta = (spawned / 14) * Math.PI * 2 + Math.random() * 0.4;
      const elev = (Math.random() - 0.35) * 1.4;
      mote.origin.copy(center);
      mote.dir.set(Math.cos(theta), elev, Math.sin(theta)).normalize();
      mote.age = 0;
      mote.active = true;
      spawned++;
    }
  };

  useFrame(({ clock, camera, pointer }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = reducedMotion ? 0 : clock.elapsedTime;

    // Approximate pointer ray target in the camera's active realm plane
    pointerWorld.set(
      camera.position.x + pointer.x * 4.2,
      camera.position.y + pointer.y * 2.5,
      camera.position.z - 5.2
    );

    for (let i = 0; i < agents.length; i++) {
      const a = agents[i];
      const sprite = spriteRefs.current[i];
      const hitMesh = hitMeshRefs.current[i];
      if (!sprite) continue;

      // Skip heavy updates when far offscreen
      const camDistZ = Math.abs(a.anchor.z - camera.position.z);
      if (camDistZ > 24) {
        sprite.visible = false;
        if (hitMesh) hitMesh.visible = false;
        continue;
      }
      sprite.visible = true;
      if (hitMesh) hitMesh.visible = true;

      // Natural organic meandering orbit around anchor
      const wanderX = Math.sin(t * a.speed + a.phase) * 0.68 + Math.cos(t * 0.31 + a.phase * 1.7) * 0.32;
      const wanderY = Math.sin(t * (a.speed * 1.25) + a.phase * 0.8) * 0.42 + Math.cos(t * 0.48 + a.phase) * 0.18;
      const wanderZ = Math.cos(t * (a.speed * 0.85) + a.phase * 1.2) * 0.55;

      tmpVec.set(a.anchor.x + wanderX, a.anchor.y + wanderY, a.anchor.z + wanderZ);

      // Interactive cursor relationship:
      // Curious fireflies drift gently closer at medium distance, then disperse softly if too close
      if (!reducedMotion) {
        const distToPointer = a.pos.distanceTo(pointerWorld);
        if (distToPointer < 1.15) {
          // Gentle dispersal away from close pointer
          a.scatterVec
            .copy(a.pos)
            .sub(pointerWorld)
            .normalize()
            .multiplyScalar((1.15 - distToPointer) * 1.45);
          tmpVec.add(a.scatterVec);
        } else if (a.curious && distToPointer < 4.2) {
          // Gentle curiosity approach
          const pull = (1 - (distToPointer - 1.15) / 3.05) * 0.42;
          tmpVec.lerp(pointerWorld, pull);
        }
      }

      a.pos.x = THREE.MathUtils.damp(a.pos.x, tmpVec.x, 3.2, dt);
      a.pos.y = THREE.MathUtils.damp(a.pos.y, tmpVec.y, 3.2, dt);
      a.pos.z = THREE.MathUtils.damp(a.pos.z, tmpVec.z, 3.2, dt);

      if (a.burstTimer > 0) {
        a.burstTimer = Math.max(0, a.burstTimer - dt);
      }

      sprite.position.copy(a.pos);
      if (hitMesh) hitMesh.position.copy(a.pos);

      const pulse = 0.55 + 0.45 * Math.sin(t * (2.1 + (i % 3) * 0.5) + a.phase * 2.1);
      const flare = 1 + a.burstTimer * 1.9;
      const scale = a.size * (0.75 + pulse * 0.55) * flare;
      sprite.scale.set(scale, scale, 1);
      (sprite.material as THREE.SpriteMaterial).opacity = Math.min(1, (0.42 + pulse * 0.52) * flare);
    }

    // Update click burst motes
    for (let i = 0; i < BURST_POOL_SIZE; i++) {
      const m = burstPool[i];
      const bSprite = burstSpriteRefs.current[i];
      if (!bSprite) continue;
      if (!m.active) {
        bSprite.visible = false;
        continue;
      }
      m.age += dt;
      const life = 0.95;
      if (m.age >= life) {
        m.active = false;
        bSprite.visible = false;
        continue;
      }
      const p = m.age / life;
      bSprite.visible = true;
      bSprite.position.set(
        m.origin.x + m.dir.x * p * 1.05,
        m.origin.y + m.dir.y * p * 1.05 + Math.sin(p * Math.PI) * 0.16,
        m.origin.z + m.dir.z * p * 1.05
      );
      const s = 0.14 * (1 - p * 0.7);
      bSprite.scale.set(s, s, 1);
      (bSprite.material as THREE.SpriteMaterial).opacity = (1 - p) * 0.95;
    }
  });

  const handleFireflyClick = (idx: number, e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const a = agents[idx];
    if (!a) return;
    a.burstTimer = 0.9;
    // Scatter lightly after being tapped
    a.anchor.x += (Math.random() - 0.5) * 0.5;
    a.anchor.y += (Math.random() - 0.5) * 0.3;
    spawnBurst(a.pos);
    onFireflySpark?.(a.pos);
  };

  return (
    <group>
      {agents.map((a, i) => (
        <group key={`ff-${i}`}>
          <sprite
            ref={(el) => {
              spriteRefs.current[i] = el;
            }}
            position={a.anchor}
            scale={[a.size, a.size, 1]}
          >
            <spriteMaterial
              map={glowTexture}
              color={a.color}
              transparent
              opacity={0.75}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </sprite>
          {/* Invisible generous hit sphere so visitors can effortlessly catch & click fireflies */}
          <mesh
            ref={(el) => {
              hitMeshRefs.current[i] = el;
            }}
            position={a.anchor}
            onClick={(e) => handleFireflyClick(i, e)}
            onPointerOver={(e) => {
              e.stopPropagation();
              document.body.style.cursor = 'pointer';
              onHoverChange?.('Firefly · Click for a starlight spark');
            }}
            onPointerOut={() => {
              document.body.style.cursor = 'auto';
              onHoverChange?.(null);
            }}
          >
            <sphereGeometry args={[0.24, 6, 6]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        </group>
      ))}

      {burstPool.map((m, i) => (
        <sprite
          key={`ff-burst-${i}`}
          ref={(el) => {
            burstSpriteRefs.current[i] = el;
          }}
          visible={false}
        >
          <spriteMaterial
            map={glowTexture}
            color={m.color}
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

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';

interface ContactSanctuaryProps {
  reducedMotion: boolean;
  primaryColor: string;
  secondaryColor: string;
  goldColor?: string;
  onPondRipple?: () => void;
  onHoverChange?: (label: string | null) => void;
}

const POND_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const POND_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uRipple;
  uniform vec3 uBaseColor;
  uniform vec3 uAccentColor;
  uniform vec3 uGoldColor;
  varying vec2 vUv;

  void main() {
    vec2 centered = vUv - vec2(0.5);
    float dist = length(centered) * 2.0;
    if (dist > 1.0) discard;

    // Gentle concentric water ripples + triggered click wave
    float waveA = sin(dist * 24.0 - uTime * 1.8) * 0.5 + 0.5;
    float clickWave = exp(-abs(dist - (1.0 - uRipple)) * 18.0) * uRipple;
    float moonReflection = exp(-pow(length(centered - vec2(0.0, 0.08)) * 4.5, 2.0));

    vec3 col = mix(uBaseColor, uAccentColor, waveA * 0.22 + moonReflection * 0.55);
    col += uGoldColor * clickWave * 0.9;
    col += vec3(0.98, 0.96, 1.0) * moonReflection * 0.35;

    float edgeFade = smoothstep(1.0, 0.72, dist);
    gl_FragColor = vec4(col, edgeFade * (0.62 + clickWave * 0.32));
  }
`;

export default function ContactSanctuary({
  reducedMotion,
  primaryColor,
  secondaryColor,
  goldColor = '#f4d8b8',
  onPondRipple,
  onHoverChange,
}: ContactSanctuaryProps) {
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.Points>(null);
  const rippleEnergyRef = useRef(0);
  const [pondHovered, setPondHovered] = useState(false);

  const pondMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uRipple: { value: 0 },
          uBaseColor: { value: new THREE.Color('#0d0924') },
          uAccentColor: { value: new THREE.Color(primaryColor) },
          uGoldColor: { value: new THREE.Color(goldColor) },
        },
        vertexShader: POND_VERTEX_SHADER,
        fragmentShader: POND_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
      }),
    [primaryColor, goldColor]
  );

  useEffect(() => () => pondMaterial.dispose(), [pondMaterial]);

  const dustPositions = useMemo(() => {
    const count = 180;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.8 + Math.random() * 3.6;
      arr[i * 3] = Math.cos(a) * r;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 3.5;
      arr[i * 3 + 2] = Math.sin(a) * r;
    }
    return arr;
  }, []);

  useFrame(({ clock, camera }, delta) => {
    if (Math.abs(-47.2 - camera.position.z) > 28) return;
    const dt = Math.min(delta, 0.05);
    const t = reducedMotion ? 0 : clock.elapsedTime;

    pondMaterial.uniforms.uTime.value = t;
    if (rippleEnergyRef.current > 0) {
      rippleEnergyRef.current = Math.max(0, rippleEnergyRef.current - dt * 0.85);
    }
    pondMaterial.uniforms.uRipple.value = rippleEnergyRef.current;

    if (reducedMotion) return;

    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = t * 0.09;
      ring1Ref.current.rotation.x = 1.2 + Math.sin(t * 0.25) * 0.06;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z = -t * 0.06;
      ring2Ref.current.rotation.y = 0.55 + Math.cos(t * 0.2) * 0.05;
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.x = -0.9 + Math.sin(t * 0.18) * 0.05;
      ring3Ref.current.rotation.z = t * 0.04;
    }
    if (coreRef.current) {
      const pulse = 1 + Math.sin(t * 1.1) * 0.05 + rippleEnergyRef.current * 0.12;
      coreRef.current.scale.setScalar(pulse);
    }
    if (particlesRef.current) {
      particlesRef.current.rotation.y = t * 0.035;
    }
  });

  return (
    <group position={[0, 1.15, -47.2]}>
      {/* Moonlit sanctuary pearl core / full moon orb */}
      <mesh ref={coreRef} position={[0, 0.55, -0.5]}>
        <sphereGeometry args={[0.38, 32, 32]} />
        <meshPhysicalMaterial
          color="#faf7ff"
          emissive={primaryColor}
          emissiveIntensity={pondHovered ? 0.95 : 0.62}
          roughness={0.14}
          metalness={0.25}
          clearcoat={1}
          transparent
          opacity={0.74}
        />
      </mesh>

      {/* Reflective Moonlit Pond beneath the sanctuary */}
      <mesh
        position={[0, -2.38, 0.4]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={pondMaterial}
        onPointerOver={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          setPondHovered(true);
          document.body.style.cursor = 'pointer';
          onHoverChange?.('Moonlit Sanctuary Pond · Click to send a ripple');
        }}
        onPointerOut={() => {
          setPondHovered(false);
          document.body.style.cursor = 'auto';
          onHoverChange?.(null);
        }}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          rippleEnergyRef.current = 1;
          onPondRipple?.();
        }}
      >
        <circleGeometry args={[3.35, 48]} />
      </mesh>

      {/* Floating luminous lotus pads on the moonlit pond */}
      {[
        [-1.35, -2.35, 1.1],
        [1.45, -2.35, 0.85],
        [-0.85, -2.35, -0.65],
      ].map((pos, idx) => (
        <mesh key={idx} position={pos as [number, number, number]} rotation={[-Math.PI / 2, 0, idx * 0.9]}>
          <circleGeometry args={[0.24, 16, 0, Math.PI * 1.75]} />
          <meshStandardMaterial color="#251742" emissive={secondaryColor} emissiveIntensity={0.42} side={THREE.DoubleSide} />
        </mesh>
      ))}

      {/* Concentric serene halo rings */}
      <mesh ref={ring1Ref}>
        <torusGeometry args={[2.1, 0.008, 8, 120]} />
        <meshBasicMaterial color={primaryColor} transparent opacity={0.42} />
      </mesh>
      <mesh ref={ring2Ref}>
        <torusGeometry args={[2.85, 0.006, 8, 120]} />
        <meshBasicMaterial color={secondaryColor} transparent opacity={0.32} />
      </mesh>
      <mesh ref={ring3Ref}>
        <torusGeometry args={[3.5, 0.005, 8, 120]} />
        <meshBasicMaterial color="#e7dff0" transparent opacity={0.22} />
      </mesh>

      {/* Ascending sanctuary dust */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[dustPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.032}
          color="#faf7ff"
          transparent
          opacity={0.68}
          sizeAttenuation
        />
      </points>
    </group>
  );
}

import * as THREE from 'three';

const PARTICLE_VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aColor;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uPointerStrength;
  uniform vec3 uPointerWorld;

  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vColor = aColor;

    vec3 pos = position;
    pos.y += sin(uTime * 0.35 + aPhase) * 0.18;
    pos.x += cos(uTime * 0.28 + aPhase * 1.3) * 0.12;

    // Gentle pointer repulsion / magnetic swirl
    vec3 toPointer = pos - uPointerWorld;
    float dist = length(toPointer);
    float influence = exp(-dist * 0.55) * uPointerStrength;
    pos += normalize(toPointer + vec3(0.0001)) * influence * 0.35;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    vTwinkle = 0.55 + 0.45 * sin(uTime * 1.4 + aPhase * 6.2831);
    float distScale = 240.0 / max(-mvPosition.z, 1.2);
    gl_PointSize = clamp(aSize * uPixelRatio * distScale * (0.85 + influence * 0.6), 1.5, 24.0);
  }
`;

const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vTwinkle;
  uniform float uOpacity;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    float core = smoothstep(0.5, 0.0, d);
    float halo = pow(core, 2.2);
    float alpha = halo * vTwinkle * uOpacity;

    gl_FragColor = vec4(vColor * (0.9 + halo * 0.5), alpha);
  }
`;

export function createDustMaterial(pixelRatio: number, opacity = 0.85): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uPointerStrength: { value: 1.0 },
      uPointerWorld: { value: new THREE.Vector3(0, 0, 0) },
      uOpacity: { value: opacity },
    },
    vertexShader: PARTICLE_VERTEX_SHADER,
    fragmentShader: PARTICLE_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

import * as THREE from 'three';

const NEBULA_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldDir;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldDir = normalize(worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const NEBULA_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform vec3 uObsidian;
  uniform vec3 uPlum;
  uniform vec3 uCherry;
  uniform vec3 uIndigo;
  uniform vec3 uAccent;
  uniform vec3 uGold;

  varying vec3 vWorldDir;
  varying vec2 vUv;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
          mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
          mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      v += a * noise(p);
      p = p * 2.04 + vec3(1.7, 9.2, 4.3);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 dir = normalize(vWorldDir);
    float horizon = smoothstep(-0.65, 0.78, dir.y);
    float swirl = fbm(dir * 2.5 + vec3(uTime * 0.015, -uScroll * 0.85, uTime * 0.01));
    float veil = fbm(dir * 4.4 - vec3(uTime * 0.022, uScroll * 1.15, 0.0));

    // Soft layered celestial clouds drifting near upper horizon
    float cloudBand = exp(-pow((dir.y - 0.14) * 3.2, 2.0));
    float clouds = fbm(vec3(dir.x * 3.8 + uTime * 0.025, dir.y * 5.2, dir.z * 3.4 - uTime * 0.012));
    float cloudMask = smoothstep(0.45, 0.82, clouds) * cloudBand;

    // Shift atmospheric hue subtly across scroll realms
    vec3 deepBase = mix(uObsidian, uIndigo, horizon * 0.62 + uScroll * 0.25);
    vec3 midTone = mix(uPlum, uCherry, 0.32 + 0.32 * sin(uScroll * 4.2 + swirl * 2.2));

    vec3 col = mix(deepBase, midTone, smoothstep(0.32, 0.82, swirl) * 0.72);
    float ribbon = smoothstep(0.54, 0.88, veil * swirl * 1.48);
    col += uAccent * ribbon * 0.19;
    col += mix(uAccent, uGold, 0.35) * cloudMask * 0.14;

    // Subtle upper aurora shimmer
    float aurora = smoothstep(0.18, 0.65, dir.y) * smoothstep(0.62, 0.92, sin(dir.x * 4.0 + veil * 4.2 + uTime * 0.12) * 0.5 + 0.5);
    col += mix(uAccent, uGold, 0.25) * aurora * 0.08;

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function createNebulaMaterial(colors: {
  obsidian: string;
  plum: string;
  cherry: string;
  indigo: string;
  accent: string;
  gold?: string;
}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uObsidian: { value: new THREE.Color(colors.obsidian) },
      uPlum: { value: new THREE.Color(colors.plum) },
      uCherry: { value: new THREE.Color(colors.cherry) },
      uIndigo: { value: new THREE.Color(colors.indigo) },
      uAccent: { value: new THREE.Color(colors.accent) },
      uGold: { value: new THREE.Color(colors.gold ?? '#f4d8b8') },
    },
    vertexShader: NEBULA_VERTEX_SHADER,
    fragmentShader: NEBULA_FRAGMENT_SHADER,
    side: THREE.BackSide,
    depthWrite: false,
  });
}

const LIGHT_RAY_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const LIGHT_RAY_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    float vertical = smoothstep(0.0, 0.28, vUv.y) * smoothstep(1.0, 0.18, vUv.y);
    float radial = sin(vUv.x * 3.14159);
    float shimmer = 0.78 + 0.22 * sin(uTime * 0.45 + vUv.x * 6.2831);
    float alpha = vertical * pow(radial, 1.7) * shimmer * uOpacity;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

export function createLightRayMaterial(color = '#d9c6ff', opacity = 0.08): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: opacity },
    },
    vertexShader: LIGHT_RAY_VERTEX,
    fragmentShader: LIGHT_RAY_FRAGMENT,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
}

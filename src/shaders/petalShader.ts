import * as THREE from 'three';

export interface PetalUniforms {
  [uniform: string]: THREE.IUniform<unknown>;
  uTime: THREE.IUniform<number>;
  uBloom: THREE.IUniform<number>;
  uPulse: THREE.IUniform<number>;
  uHover: THREE.IUniform<number>;
  uLayerIndex: THREE.IUniform<number>;
  uPetalSeed: THREE.IUniform<number>;
  uPointerPos: THREE.IUniform<THREE.Vector3>;
  uBaseColor: THREE.IUniform<THREE.Color>;
  uIridescentColor: THREE.IUniform<THREE.Color>;
  uRoseColor: THREE.IUniform<THREE.Color>;
  uPearlColor: THREE.IUniform<THREE.Color>;
  uVeinColor: THREE.IUniform<THREE.Color>;
  uGoldColor: THREE.IUniform<THREE.Color>;
  uOpacity: THREE.IUniform<number>;
}

const PETAL_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uBloom;
  uniform float uPulse;
  uniform float uHover;
  uniform float uLayerIndex;
  uniform float uPetalSeed;

  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  varying vec3 vWorldPos;
  varying float vRadialT;

  void main() {
    vUv = uv;
    vRadialT = uv.y;

    vec3 pos = position;

    // Gentle living oscillation stronger near ribbon tips (uv.y -> 1.0)
    float tipMask = pow(uv.y, 1.55);
    float edgeMask = abs(uv.x - 0.5) * 2.0;

    float sway = sin(uTime * 0.92 + uPetalSeed * 4.2 + uv.y * 2.8) * 0.058 * tipMask;
    float flutter = cos(uTime * 1.42 + uPetalSeed * 7.0 + edgeMask * 2.4) * 0.03 * tipMask * edgeMask;

    // Bloom pulse wave sweeps from stem to tip
    float pulseWave = sin(max(0.0, uPulse * 3.14159 - uv.y * 1.6)) * uPulse;
    pos.y += sway + flutter + pulseWave * 0.14 * tipMask;
    pos.z += (sway * 0.45) + uHover * 0.055 * tipMask;

    // Subtle organic curling as bloom factor opens
    float openBend = (1.0 - uBloom) * 0.55 * tipMask;
    pos.y += openBend * (0.45 - uLayerIndex * 0.08);
    pos.z -= openBend * 0.35;

    vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPosition.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPosition.xyz);

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const PETAL_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uBloom;
  uniform float uPulse;
  uniform float uHover;
  uniform float uLayerIndex;
  uniform float uPetalSeed;
  uniform vec3 uPointerPos;
  uniform vec3 uBaseColor;
  uniform vec3 uIridescentColor;
  uniform vec3 uRoseColor;
  uniform vec3 uPearlColor;
  uniform vec3 uVeinColor;
  uniform vec3 uGoldColor;
  uniform float uOpacity;

  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  varying vec3 vWorldPos;
  varying float vRadialT;

  void main() {
    vec3 N = normalize(vNormalWorld);
    if (!gl_FrontFacing) {
      N = -N;
    }
    vec3 V = normalize(vViewDir);

    // Fresnel rim for silk-glass thin-film reflection
    float NdotV = clamp(abs(dot(N, V)), 0.0, 1.0);
    float fresnel = pow(1.0 - NdotV, 2.35);
    float crispRim = pow(1.0 - NdotV, 4.5);

    // Thin-film pearlescent iridescence shifting with view angle, champagne gold, and silver
    float filmPhase = (1.0 - NdotV) * 3.8 + vUv.y * 1.9 + sin(vUv.x * 6.2831 + uPetalSeed) * 0.35 + uTime * 0.16;
    vec3 irid = mix(uIridescentColor, uRoseColor, 0.5 + 0.5 * sin(filmPhase));
    irid = mix(irid, uPearlColor, 0.32 + 0.32 * cos(filmPhase * 1.3 + 0.9));
    irid = mix(irid, uGoldColor, 0.18 * (0.5 + 0.5 * sin(filmPhase * 1.9 + 1.4)));

    // Procedural branching botanical veins along UV
    float centerDist = abs(vUv.x - 0.5) * 2.0;
    float spine = exp(-pow(centerDist * 9.0, 2.0)) * (1.0 - vUv.y * 0.35);
    float branchCurve = abs(fract((centerDist * 4.5 - vUv.y * 2.1) + 0.5) - 0.5);
    float fineVeins = smoothstep(0.11, 0.015, branchCurve) * smoothstep(0.05, 0.25, vUv.y) * (1.0 - smoothstep(0.75, 1.0, vUv.y));
    float veinMask = clamp(spine * 0.72 + fineVeins * 0.55, 0.0, 1.0);

    // Subtle silk micro-striations
    float silkGrain = sin((vUv.x - 0.5) * 95.0 + vUv.y * 14.0) * 0.5 + 0.5;
    float shimmer = silkGrain * 0.065;

    // Subsurface core glow: strongest near base & center of flower, radiating outward during bloom pulse
    float coreRadiant = exp(-vUv.y * 2.65);
    float pulseFront = exp(-pow((vUv.y - uPulse * 1.15) * 5.2, 2.0)) * uPulse;

    // Pointer-reactive soft illumination
    float pointerDist = length(vWorldPos - uPointerPos);
    float pointerGlow = exp(-pointerDist * 0.95) * (0.42 + uHover * 0.65);

    // Specular highlight from celestial key light
    vec3 L = normalize(vec3(0.45, 0.72, 0.65));
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 42.0) * 0.72;

    // Compose glass-silk surface color
    vec3 color = mix(uBaseColor, irid, 0.38 + fresnel * 0.56);
    color += uPearlColor * shimmer;
    color += mix(uVeinColor, uGoldColor, 0.3) * veinMask * (0.36 + pulseFront * 1.28 + pointerGlow * 0.45);
    color += mix(uPearlColor, uRoseColor, 0.45) * coreRadiant * (0.55 + uBloom * 0.35);
    color += mix(uPearlColor, uGoldColor, 0.22) * (fresnel * 0.5 + crispRim * 0.64 + spec);
    color += uIridescentColor * pointerGlow * 0.44;

    // Delicate feathering at tip and side edges for glass-like translucency
    float tipFade = smoothstep(1.0, 0.86, vUv.y);
    float edgeHighlight = smoothstep(0.96, 0.72, centerDist);
    float alpha = uOpacity * (0.42 + fresnel * 0.55 + veinMask * 0.22 + coreRadiant * 0.24 + pulseFront * 0.25);
    alpha *= mix(0.65, 1.0, edgeHighlight) * mix(0.6, 1.0, tipFade);
    alpha = clamp(alpha, 0.08, 0.94);

    gl_FragColor = vec4(color, alpha);
  }
`;

export function createPetalMaterial(options: {
  layerIndex: number;
  petalSeed: number;
  baseColor: string;
  iridescentColor: string;
  roseColor: string;
  pearlColor: string;
  veinColor: string;
  goldColor?: string;
  opacity?: number;
}): THREE.ShaderMaterial {
  const uniforms: PetalUniforms = {
    uTime: { value: 0 },
    uBloom: { value: 0 },
    uPulse: { value: 0 },
    uHover: { value: 0 },
    uLayerIndex: { value: options.layerIndex },
    uPetalSeed: { value: options.petalSeed },
    uPointerPos: { value: new THREE.Vector3(0, 0, 2) },
    uBaseColor: { value: new THREE.Color(options.baseColor) },
    uIridescentColor: { value: new THREE.Color(options.iridescentColor) },
    uRoseColor: { value: new THREE.Color(options.roseColor) },
    uPearlColor: { value: new THREE.Color(options.pearlColor) },
    uVeinColor: { value: new THREE.Color(options.veinColor) },
    uGoldColor: { value: new THREE.Color(options.goldColor ?? '#f4d8b8') },
    uOpacity: { value: options.opacity ?? 0.68 },
  };

  return new THREE.ShaderMaterial({
    uniforms,
    vertexShader: PETAL_VERTEX_SHADER,
    fragmentShader: PETAL_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.NormalBlending,
  });
}

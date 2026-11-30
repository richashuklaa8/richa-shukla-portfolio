import * as THREE from 'three';

export interface PetalGeometryOptions {
  length: number;
  maxWidth: number;
  cupDepth: number;
  archHeight: number;
  tipCurl: number;
  ribbonTaper: number;
  asymmetrySeed: number;
  stepsU?: number;
  stepsV?: number;
}

/**
 * Generates a sculptural parametric botanical petal BufferGeometry with organic
 * asymmetry, longitudinal S-curve arching, transverse cupping, fluted vein
 * micro-relief, and ribbon-like tips.
 *
 * UV convention:
 * - uv.x in [0, 1]: across petal width (0.5 is central midrib)
 * - uv.y in [0, 1]: base (0) to ribbon tip (1)
 */
export function createSculptedPetalGeometry({
  length,
  maxWidth,
  cupDepth,
  archHeight,
  tipCurl,
  ribbonTaper,
  asymmetrySeed,
  stepsU = 22,
  stepsV = 48,
}: PetalGeometryOptions): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const rowStride = stepsU + 1;

  for (let iv = 0; iv <= stepsV; iv++) {
    const v = iv / stepsV; // 0 = base, 1 = tip

    // Botanical silhouette: narrow base -> lush body -> graceful ribbon tip
    const bodyProfile = Math.pow(Math.sin(Math.PI * Math.pow(v, 0.82)), 0.68);
    const tipSlender = 1.0 - Math.pow(v, 2.6) * ribbonTaper;
    const widthAtV = maxWidth * (0.08 + 0.92 * bodyProfile) * tipSlender;

    // Asymmetric organic twist & lateral drift
    const twistAngle =
      Math.sin(v * Math.PI * 0.85 + asymmetrySeed * 1.7) * 0.16 * v +
      Math.cos(asymmetrySeed * 3.1) * 0.08 * v * v;
    const lateralSway =
      Math.sin(v * 3.2 + asymmetrySeed * 2.4) * 0.055 * length * v;

    // Longitudinal S-curve arch + outward droop / ribbon curl at tip
    const zArch =
      Math.sin(v * Math.PI * 0.9) * archHeight -
      Math.pow(v, 2.45) * tipCurl;
    const radialReach = v * length;

    for (let iu = 0; iu <= stepsU; iu++) {
      const uNorm = iu / stepsU;
      const uSigned = uNorm * 2 - 1; // -1 .. 1

      // Transverse cupping + delicate fluted edge ripple
      const cup = (1 - uSigned * uSigned) * -cupDepth * Math.sin(v * Math.PI);
      const edgeRuffle =
        Math.sin(v * 11.0 + asymmetrySeed * 5.0 + uSigned * 2.2) *
        0.022 *
        length *
        Math.pow(Math.abs(uSigned), 1.4) *
        Math.sin(v * Math.PI);

      // Subtle central midrib ridge for sculptural depth
      const midrib = Math.exp(-uSigned * uSigned * 18.0) * 0.024 * (1 - v * 0.5);

      const localX = uSigned * widthAtV + lateralSway;
      const localY = radialReach;
      const localZ = zArch + cup + edgeRuffle + midrib;

      // Apply slight organic twist around Y axis
      const cosT = Math.cos(twistAngle);
      const sinT = Math.sin(twistAngle);
      const x = localX * cosT - localZ * sinT;
      const z = localX * sinT + localZ * cosT;
      const y = localY;

      positions.push(x, y, z);
      uvs.push(uNorm, v);
    }
  }

  for (let iv = 0; iv < stepsV; iv++) {
    for (let iu = 0; iu < stepsU; iu++) {
      const a = iv * rowStride + iu;
      const b = a + rowStride;
      indices.push(a, b, a + 1);
      indices.push(b, b + 1, a + 1);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Lightweight curved petal geometry for instanced floating petals in the world.
 */
export function createDriftingPetalGeometry(): THREE.BufferGeometry {
  return createSculptedPetalGeometry({
    length: 0.42,
    maxWidth: 0.16,
    cupDepth: 0.055,
    archHeight: 0.08,
    tipCurl: 0.06,
    ribbonTaper: 0.55,
    asymmetrySeed: 1.37,
    stepsU: 8,
    stepsV: 14,
  });
}

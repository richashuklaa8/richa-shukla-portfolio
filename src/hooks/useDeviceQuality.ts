import { useEffect, useState } from 'react';
import { isWebGLAvailable } from '../utils/webgl';

export type QualityTier = 'high' | 'medium' | 'low';

export interface DeviceQuality {
  tier: QualityTier;
  isMobile: boolean;
  isTouch: boolean;
  reducedMotion: boolean;
  webglSupported: boolean;
  dpr: [number, number];
  petalStepsU: number;
  petalStepsV: number;
  dustCount: number;
  floatingPetalCount: number;
  starCount: number;
  fireflyCount: number;
  waterfallCount: number;
  floraDensity: 'full' | 'balanced' | 'light';
}

function evaluateDeviceQuality(): DeviceQuality {
  if (typeof window === 'undefined') {
    return {
      tier: 'high',
      isMobile: false,
      isTouch: false,
      reducedMotion: false,
      webglSupported: true,
      dpr: [1, 1.75],
      petalStepsU: 52,
      petalStepsV: 22,
      dustCount: 900,
      floatingPetalCount: 28,
      starCount: 1100,
      fireflyCount: 42,
      waterfallCount: 140,
      floraDensity: 'full',
    };
  }

  const width = window.innerWidth;
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1100;
  const isTouch =
    'ontouchstart' in window || (navigator.maxTouchPoints ?? 0) > 0;
  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;
  const cores = navigator.hardwareConcurrency ?? 4;
  const webglSupported = isWebGLAvailable();

  let tier: QualityTier = 'high';
  if (reducedMotion || isMobile || cores <= 2) {
    tier = isMobile && cores >= 6 ? 'medium' : 'low';
  } else if (isTablet || cores <= 4) {
    tier = 'medium';
  }

  if (tier === 'low') {
    return {
      tier,
      isMobile,
      isTouch,
      reducedMotion,
      webglSupported,
      dpr: [1, 1.25],
      petalStepsU: 30,
      petalStepsV: 14,
      dustCount: 340,
      floatingPetalCount: 12,
      starCount: 450,
      fireflyCount: 18,
      waterfallCount: 55,
      floraDensity: 'light',
    };
  }

  if (tier === 'medium') {
    return {
      tier,
      isMobile,
      isTouch,
      reducedMotion,
      webglSupported,
      dpr: [1, 1.5],
      petalStepsU: 42,
      petalStepsV: 18,
      dustCount: 600,
      floatingPetalCount: 20,
      starCount: 750,
      fireflyCount: 28,
      waterfallCount: 95,
      floraDensity: 'balanced',
    };
  }

  return {
    tier,
    isMobile,
    isTouch,
    reducedMotion,
    webglSupported,
    dpr: [1, 1.75],
    petalStepsU: 54,
    petalStepsV: 24,
    dustCount: 900,
    floatingPetalCount: 28,
    starCount: 1100,
    fireflyCount: 42,
    waterfallCount: 140,
    floraDensity: 'full',
  };
}

/**
 * Provides adaptive 3D quality settings, viewport breakpoints, touch detection,
 * WebGL capability check, and prefers-reduced-motion state.
 */
export function useDeviceQuality(): DeviceQuality {
  const [quality, setQuality] = useState<DeviceQuality>(() =>
    evaluateDeviceQuality()
  );

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleUpdate = () => setQuality(evaluateDeviceQuality());

    window.addEventListener('resize', handleUpdate);
    motionQuery.addEventListener('change', handleUpdate);

    return () => {
      window.removeEventListener('resize', handleUpdate);
      motionQuery.removeEventListener('change', handleUpdate);
    };
  }, []);

  return quality;
}

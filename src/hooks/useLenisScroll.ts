import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { NAV_ITEMS, type SectionId } from '../data/portfolio';

gsap.registerPlugin(ScrollTrigger);

export interface ScrollRuntime {
  progressRef: React.MutableRefObject<number>;
  velocityRef: React.MutableRefObject<number>;
  activeSection: SectionId;
  scrollProgress: number;
  scrollToSection: (id: string) => void;
  scrollToTop: () => void;
}

/**
 * Coordinates Lenis smooth scrolling with GSAP ScrollTrigger and exposes a
 * zero-re-render mutable progress ref for 60 FPS R3F frame updates alongside
 * throttled active-section tracking for navigation UI.
 */
export function useLenisScroll(
  reducedMotion: boolean,
  enabled: boolean
): ScrollRuntime {
  const progressRef = useRef(0);
  const velocityRef = useRef(0);
  const lenisRef = useRef<Lenis | null>(null);
  const [activeSection, setActiveSection] = useState<SectionId>('home');
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    if (!enabled) return;

    const lenis = new Lenis({
      duration: reducedMotion ? 0.01 : 1.25,
      easing: (t: number) => 1 - Math.pow(1 - t, 4),
      smoothWheel: !reducedMotion,
      wheelMultiplier: 0.85,
      touchMultiplier: 1.2,
    });

    lenisRef.current = lenis;

    const handleScroll = (e: { progress?: number; velocity?: number }) => {
      const p = typeof e.progress === 'number' ? e.progress : 0;
      progressRef.current = p;
      velocityRef.current = typeof e.velocity === 'number' ? e.velocity : 0;
      ScrollTrigger.update();
    };

    lenis.on('scroll', handleScroll);

    const tickerFn = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    // Sync lightweight UI scroll indicator without thrashing React on every pixel
    const uiTrigger = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        progressRef.current = self.progress;
        setScrollProgress(self.progress);
      },
    });

    // Track active section cleanly via ScrollTrigger
    const sectionTriggers = NAV_ITEMS.map((item) => {
      const el = document.getElementById(item.id);
      if (!el) return null;
      return ScrollTrigger.create({
        trigger: el,
        start: 'top 46%',
        end: 'bottom 46%',
        onEnter: () => setActiveSection(item.id),
        onEnterBack: () => setActiveSection(item.id),
      });
    }).filter(Boolean) as ScrollTrigger[];

    return () => {
      uiTrigger.kill();
      sectionTriggers.forEach((st) => st.kill());
      gsap.ticker.remove(tickerFn);
      lenis.off('scroll', handleScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [enabled, reducedMotion]);

  const scrollToSection = useCallback(
    (id: string) => {
      const cleanId = id.replace(/^#/, '');
      const el = document.getElementById(cleanId);
      if (!el) return;
      if (lenisRef.current && !reducedMotion) {
        lenisRef.current.scrollTo(el, { offset: -20, duration: 1.35 });
      } else {
        el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    },
    [reducedMotion]
  );

  const scrollToTop = useCallback(() => {
    if (lenisRef.current && !reducedMotion) {
      lenisRef.current.scrollTo(0, { duration: 1.4 });
    } else {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  }, [reducedMotion]);

  return {
    progressRef,
    velocityRef,
    activeSection,
    scrollProgress,
    scrollToSection,
    scrollToTop,
  };
}

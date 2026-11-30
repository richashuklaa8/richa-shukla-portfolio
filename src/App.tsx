import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ATMOSPHERE_PRESETS, type AtmospherePreset, type SectionId } from './data/portfolio';
import { INTERESTS } from './data/interests';
import { ENCHANTED_RELICS, type EnchantedRelic } from './data/discoveries';
import type { JourneyMilestone } from './data/journey';
import { useDeviceQuality } from './hooks/useDeviceQuality';
import { useLenisScroll } from './hooks/useLenisScroll';
import CelestialWorld from './scenes/CelestialWorld';
import LoadingSequence from './components/LoadingSequence';
import Navbar from './components/Navbar';
import CelestialCursor from './components/CelestialCursor';
import RealmHUD from './components/RealmHUD';
import WebGLFallback, { WebGLErrorBoundary } from './components/WebGLFallback';
import SecretConsole from './components/SecretConsole';
import Footer from './components/Footer';
import HeroSection from './sections/HeroSection';
import AboutSection from './sections/AboutSection';
import ProjectsSection from './sections/ProjectsSection';
import JourneySection from './sections/JourneySection';
import InterestsSection from './sections/InterestsSection';
import ContactSection from './sections/ContactSection';

export default function App() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [eventSource, setEventSource] = useState<HTMLElement | null>(null);

  const quality = useDeviceQuality();
  const [introDone, setIntroDone] = useState(quality.reducedMotion);
  const {
    progressRef,
    activeSection,
    scrollProgress,
    scrollToSection,
    scrollToTop,
  } = useLenisScroll(quality.reducedMotion, introDone);

  const [bloomCount, setBloomCount] = useState(0);
  const [flowerHovered, setFlowerHovered] = useState(false);
  const [flowerBloomed, setFlowerBloomed] = useState(false);
  const [inspectMode, setInspectMode] = useState(false);
  const [activeProjectIndex, setActiveProjectIndex] = useState(0);
  const [selectedInterestId, setSelectedInterestId] = useState(INTERESTS[0].id);
  const [activeMilestoneId, setActiveMilestoneId] = useState<string | null>(null);

  // Enchanted world exploration states
  const [discoveredRelicIds, setDiscoveredRelicIds] = useState<string[]>([]);
  const [activeRelic, setActiveRelic] = useState<EnchantedRelic | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const [fireflySparks, setFireflySparks] = useState(0);
  const [hoverHint, setHoverHint] = useState<string | null>(null);

  const [atmosphereId, setAtmosphereId] =
    useState<AtmospherePreset['id']>('obsidian');
  const [consoleOpen, setConsoleOpen] = useState(false);
  const [supernovaUnlocked, setSupernovaUnlocked] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const keyBufferRef = useRef('');

  useEffect(() => {
    if (rootRef.current) {
      setEventSource(rootRef.current);
    }
  }, []);

  const showToast = useCallback((message: string) => {
    setToastMsg(message);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === message ? null : prev));
    }, 3400);
  }, []);

  const handleFlowerClick = useCallback(() => {
    setBloomCount((prev) => {
      const next = prev + 1;
      if (next === 3 && !supernovaUnlocked) {
        setSupernovaUnlocked(true);
        showToast('✧ CELESTIAL RESONANCE UNLOCKED — SPECIMEN IN FULL BLOOM');
      } else {
        showToast('✧ SPECIMEN 001 — BLOOM PULSE TRIGGERED');
      }
      return next;
    });
  }, [supernovaUnlocked, showToast]);

  const handleDiscoverRelic = useCallback(
    (relic: EnchantedRelic) => {
      setActiveRelic(relic);
      setDiscoveredRelicIds((prev) => {
        if (prev.includes(relic.id)) {
          showToast(`✧ ${relic.name.toUpperCase()}`);
          return prev;
        }
        const next = [...prev, relic.id];
        if (next.length === ENCHANTED_RELICS.length) {
          setSupernovaUnlocked(true);
          showToast('✧ ALL 8 RELICS DISCOVERED — SANCTUARY RESONANCE AWAKENED');
        } else {
          showToast(`✧ RELIC DISCOVERED (${next.length}/${ENCHANTED_RELICS.length}): ${relic.name.toUpperCase()}`);
        }
        return next;
      });
    },
    [showToast]
  );

  const handlePortalNavigate = useCallback(
    (realmId: SectionId, realmLabel: string) => {
      if (inspectMode) setInspectMode(false);
      scrollToSection(realmId);
      showToast(`✧ ENTERING ${realmLabel.toUpperCase()}`);
    },
    [inspectMode, scrollToSection, showToast]
  );

  const handleSelectMilestone = useCallback(
    (milestone: JourneyMilestone) => {
      setActiveMilestoneId(milestone.id);
      showToast(`✧ ${milestone.period} — ${milestone.title.toUpperCase()}`);
    },
    [showToast]
  );

  const handleFireflySpark = useCallback(() => {
    setFireflySparks((c) => {
      const next = c + 1;
      if (next === 5) {
        showToast('✧ FIREFLY CHORUS AWAKENED — 5 STARLIGHT SPARKS');
      }
      return next;
    });
  }, [showToast]);

  const handleToggleInspect = useCallback(() => {
    setInspectMode((prev) => {
      const next = !prev;
      if (next) {
        scrollToTop();
        showToast('CLOSE-UP INSPECTION — DRAG TO ORBIT');
      }
      return next;
    });
  }, [scrollToTop, showToast]);

  // Keyboard Easter Egg: typing "richa" opens hidden atmosphere console; ESC exits modals/inspect
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setInspectMode(false);
        setConsoleOpen(false);
        setGuideOpen(false);
        setActiveRelic(null);
        return;
      }
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key.length === 1) {
        keyBufferRef.current = (keyBufferRef.current + e.key.toLowerCase()).slice(-5);
        if (keyBufferRef.current === 'richa') {
          setConsoleOpen((open) => !open);
          keyBufferRef.current = '';
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const atmosphere = ATMOSPHERE_PRESETS[atmosphereId];

  return (
    <div ref={rootRef} className="app-root">
      <LoadingSequence
        reducedMotion={quality.reducedMotion}
        onComplete={() => setIntroDone(true)}
      />

      <CelestialCursor
        disabled={quality.isTouch || quality.reducedMotion}
        isOverInteractive3D={flowerHovered || Boolean(hoverHint)}
      />

      {/* Persistent Evolving 3D Enchanted Fairy Universe */}
      {quality.webglSupported ? (
        <WebGLErrorBoundary fallback={<WebGLFallback />}>
          <CelestialWorld
            quality={quality}
            atmosphere={atmosphere}
            scrollProgressRef={progressRef}
            eventSource={eventSource}
            bloomTriggeredCount={bloomCount}
            supernovaUnlocked={supernovaUnlocked}
            inspectMode={inspectMode}
            activeProjectIndex={activeProjectIndex}
            selectedInterestId={selectedInterestId}
            activeMilestoneId={activeMilestoneId}
            discoveredRelicIds={discoveredRelicIds}
            onFlowerClick={handleFlowerClick}
            onFlowerBloomChange={setFlowerBloomed}
            onFlowerHoverChange={setFlowerHovered}
            onSelectProject={setActiveProjectIndex}
            onSelectInterest={setSelectedInterestId}
            onSelectMilestone={handleSelectMilestone}
            onDiscoverRelic={handleDiscoverRelic}
            onPortalNavigate={handlePortalNavigate}
            onWorldWhisper={showToast}
            onHoverHintChange={setHoverHint}
            onFireflySpark={handleFireflySpark}
          />
        </WebGLErrorBoundary>
      ) : (
        <WebGLFallback />
      )}

      <Navbar
        activeSection={activeSection}
        scrollProgress={scrollProgress}
        inspectMode={inspectMode}
        onToggleInspect={handleToggleInspect}
        onNavigate={(id) => {
          if (inspectMode) setInspectMode(false);
          scrollToSection(id);
        }}
      />

      {!inspectMode && (
        <RealmHUD
          activeSection={activeSection}
          discoveredIds={discoveredRelicIds}
          fireflySparks={fireflySparks}
          hoverHint={hoverHint}
          activeRelic={activeRelic}
          guideOpen={guideOpen}
          onToggleGuide={() => setGuideOpen((v) => !v)}
          onCloseRelic={() => setActiveRelic(null)}
          onNavigateRealm={(id) => scrollToSection(id)}
        />
      )}

      <main className={`world-foreground ${inspectMode ? 'is-inspecting' : ''}`}>
        <HeroSection
          flowerHovered={flowerHovered}
          flowerBloomed={flowerBloomed}
          inspectMode={inspectMode}
          bloomCount={bloomCount}
          supernovaUnlocked={supernovaUnlocked}
          onExplore={() => scrollToSection('about')}
          onViewProjects={() => scrollToSection('projects')}
          onTriggerBloom={handleFlowerClick}
          onToggleInspect={handleToggleInspect}
        />

        {!inspectMode && (
          <>
            <AboutSection reducedMotion={quality.reducedMotion} />

            <ProjectsSection
              activeIndex={activeProjectIndex}
              onSelectProject={setActiveProjectIndex}
            />

            <JourneySection
              reducedMotion={quality.reducedMotion}
              activeMilestoneId={activeMilestoneId}
              onSelectMilestone={setActiveMilestoneId}
            />

            <InterestsSection
              selectedId={selectedInterestId}
              onSelectInterest={setSelectedInterestId}
            />

            <ContactSection />
          </>
        )}
      </main>

      {!inspectMode && (
        <Footer
          onBackToTop={scrollToTop}
          onOpenConsole={() => setConsoleOpen(true)}
        />
      )}

      <SecretConsole
        open={consoleOpen}
        atmosphereId={atmosphereId}
        supernovaUnlocked={supernovaUnlocked}
        onSelectAtmosphere={(id) => {
          setAtmosphereId(id);
          showToast(`✧ ATMOSPHERE: ${ATMOSPHERE_PRESETS[id].name.toUpperCase()}`);
        }}
        onTriggerSupernova={() => {
          setSupernovaUnlocked(true);
          setBloomCount((c) => c + 1);
          showToast('✧ SUPERNOVA CELESTIAL BLOOM ACTIVATED');
        }}
        onClose={() => setConsoleOpen(false)}
      />

      <AnimatePresence>
        {toastMsg && (
          <motion.div
            className="celestial-toast"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            role="status"
            aria-live="polite"
          >
            {toastMsg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

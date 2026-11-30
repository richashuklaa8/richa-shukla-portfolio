import { motion, AnimatePresence } from 'framer-motion';
import { ArrowDown, ArrowUpRight, Eye, Sparkles } from 'lucide-react';
import { SITE_IDENTITY } from '../data/portfolio';
import MagneticButton from '../components/MagneticButton';

interface HeroSectionProps {
  flowerHovered: boolean;
  flowerBloomed: boolean;
  inspectMode: boolean;
  bloomCount: number;
  supernovaUnlocked: boolean;
  onExplore: () => void;
  onViewProjects: () => void;
  onTriggerBloom: () => void;
  onToggleInspect: () => void;
}

export default function HeroSection({
  flowerHovered,
  flowerBloomed,
  inspectMode,
  bloomCount,
  supernovaUnlocked,
  onExplore,
  onViewProjects,
  onTriggerBloom,
  onToggleInspect,
}: HeroSectionProps) {
  return (
    <section id="home" className="hero-section">
      <AnimatePresence mode="wait">
        {!inspectMode ? (
          <motion.div
            key="hero-editorial"
            className="hero-grid"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="hero-copy-col">
              <div className="hero-eyebrow">
                <span className="eyebrow-glyph" aria-hidden="true">✧</span>
                <span className="eyebrow-brand">{SITE_IDENTITY.brand}</span>
                <span className="eyebrow-divider" aria-hidden="true" />
                <span className="eyebrow-coords">{SITE_IDENTITY.coordinates}</span>
              </div>

              <div className="hero-owner-name">{SITE_IDENTITY.owner}</div>

              <h1 className="hero-headline">
                Building at the intersection of{' '}
                <em>intelligence</em>, <em>imagination</em> and technology.
              </h1>

              <p className="hero-supporting">
                {SITE_IDENTITY.supportingLine}
              </p>

              <div className="hero-actions">
                <MagneticButton className="btn-celestial-primary" onClick={onExplore}>
                  <span>{SITE_IDENTITY.primaryCta}</span>
                  <ArrowDown size={14} aria-hidden="true" />
                </MagneticButton>

                <MagneticButton className="btn-celestial-ghost" onClick={onViewProjects}>
                  <span>{SITE_IDENTITY.secondaryCta}</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </MagneticButton>
              </div>

              <div className="hero-specimen-bar">
                <button
                  type="button"
                  className="specimen-chip"
                  onClick={onTriggerBloom}
                >
                  <Sparkles size={12} aria-hidden="true" />
                  <span>
                    PULSE BLOOM {bloomCount > 0 ? `(${bloomCount})` : ''}
                  </span>
                </button>

                <button
                  type="button"
                  className="specimen-chip"
                  onClick={onToggleInspect}
                >
                  <Eye size={12} aria-hidden="true" />
                  <span>CLOSE-UP MODE</span>
                </button>
              </div>
            </div>

            {/* Transparent 3D Specimen Stage Overlay Hints */}
            <div className="hero-stage-col" aria-hidden="true">
              <div className="stage-meta-top">
                <span>{SITE_IDENTITY.specimenLabel}</span>
                {supernovaUnlocked && (
                  <span className="supernova-pill">✧ FULL RESONANCE</span>
                )}
              </div>

              <AnimatePresence>
                {flowerHovered && (
                  <motion.div
                    className="flower-hover-hint"
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.96 }}
                    transition={{ duration: 0.25 }}
                  >
                    <span>{flowerBloomed ? 'TAP FLOWER TO CLOSE' : 'TAP FLOWER TO BLOOM'}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence>
                {flowerBloomed && (
                  <motion.div
                    className="flower-bloom-message"
                    initial={{ opacity: 0, y: 16, filter: 'blur(8px)', scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)', scale: 1 }}
                    exit={{ opacity: 0, y: 8, filter: 'blur(6px)', scale: 0.98 }}
                    transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1], delay: 0.25 }}
                  >
                    <span className="bloom-message-ornament">✧ &nbsp; ✦ &nbsp; ✧</span>
                    <span className="bloom-message-title">Every little idea begins somewhere.</span>
                    <span className="bloom-message-subtitle">Here's a glimpse into mine.</span>
                    <span className="bloom-message-caption">TAP THE FLOWER TO CLOSE · TAP AGAIN TO OPEN</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="stage-meta-bottom">
                <span>TRANSLUCENT BOTANICAL SCULPTURE</span>
                <span>INTERACTIVE WEBGL</span>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="hero-inspect-hud"
            className="inspect-hud"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.45 }}
          >
            <div className="inspect-hud-card">
              <div className="inspect-hud-meta">
                <span>SPECIMEN Nº 001 // CLOSE-UP INSPECTION</span>
                <p>Drag to orbit · Scroll to zoom · Click the flower to open / close</p>
              </div>
              <div className="inspect-hud-actions">
                <button
                  type="button"
                  className="specimen-chip"
                  onClick={onTriggerBloom}
                >
                  <Sparkles size={13} />
                  <span>BLOOM PULSE</span>
                </button>
                <button
                  type="button"
                  className="btn-celestial-ghost"
                  onClick={onToggleInspect}
                >
                  <span>EXIT INSPECT</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!inspectMode && (
        <button
          type="button"
          className="hero-scroll-cue"
          onClick={onExplore}
          aria-label="Scroll to About section"
        >
          <span>SCROLL TO ENTER</span>
          <span className="scroll-stem" aria-hidden="true" />
        </button>
      )}
    </section>
  );
}

import { AnimatePresence, motion } from 'framer-motion';
import { Compass, Sparkles, X } from 'lucide-react';
import { ENCHANTED_RELICS, type EnchantedRelic } from '../data/discoveries';
import { NAV_ITEMS, type SectionId } from '../data/portfolio';

interface RealmHUDProps {
  activeSection: SectionId;
  discoveredIds: string[];
  fireflySparks: number;
  hoverHint: string | null;
  activeRelic: EnchantedRelic | null;
  guideOpen: boolean;
  onToggleGuide: () => void;
  onCloseRelic: () => void;
  onNavigateRealm: (id: SectionId) => void;
}

export default function RealmHUD({
  activeSection,
  discoveredIds,
  fireflySparks,
  hoverHint,
  activeRelic,
  guideOpen,
  onToggleGuide,
  onCloseRelic,
  onNavigateRealm,
}: RealmHUDProps) {
  const currentRealm =
    NAV_ITEMS.find((n) => n.id === activeSection) ?? NAV_ITEMS[0];

  return (
    <>
      {/* Subtle floating realm & relic counter */}
      <div className="realm-hud-bar">
        <div className="realm-location-pill" aria-live="polite">
          <span className="realm-idx">{currentRealm.index}</span>
          <span className="realm-sep" aria-hidden="true">·</span>
          <span className="realm-name">{currentRealm.realmName}</span>
        </div>

        <button
          type="button"
          className="relic-counter-pill"
          onClick={onToggleGuide}
          title="Open Enchanted Field Guide & Relics"
          aria-expanded={guideOpen}
        >
          <Sparkles size={12} aria-hidden="true" />
          <span>
            {discoveredIds.length}/{ENCHANTED_RELICS.length} RELICS
          </span>
          {fireflySparks > 0 && (
            <span className="firefly-spark-badge">· {fireflySparks} ✦</span>
          )}
        </button>
      </div>

      {/* Contextual 3D hover whisper */}
      <AnimatePresence>
        {hoverHint && (
          <motion.div
            key={hoverHint}
            className="world-hover-whisper"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.2 }}
            aria-hidden="true"
          >
            <span className="whisper-star">✧</span>
            <span>{hoverHint}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Discovered Relic Lore Card */}
      <AnimatePresence>
        {activeRelic && (
          <motion.aside
            className="relic-reveal-card"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-label={activeRelic.name}
          >
            <div className="relic-card-top">
              <span className="relic-realm-tag">
                ✧ {activeRelic.realmLabel.toUpperCase()}
              </span>
              <button
                type="button"
                className="relic-close-btn"
                onClick={onCloseRelic}
                aria-label="Close relic note"
              >
                <X size={14} />
              </button>
            </div>
            <h4>{activeRelic.name}</h4>
            <p className="relic-whisper">{activeRelic.whisper}</p>
            <p className="relic-lore">{activeRelic.lore}</p>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Optional Enchanted Field Guide Modal */}
      <AnimatePresence>
        {guideOpen && (
          <motion.div
            className="secret-console-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onToggleGuide}
          >
            <motion.aside
              className="field-guide-panel"
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              aria-label="Enchanted World Field Guide"
            >
              <div className="console-head">
                <span className="console-badge">
                  <Compass size={13} /> ENCHANTED FIELD GUIDE
                </span>
                <button
                  type="button"
                  className="console-close"
                  onClick={onToggleGuide}
                  aria-label="Close field guide"
                >
                  <X size={16} />
                </button>
              </div>

              <p className="console-note">
                Explore six celestial realms, awaken glowing flora, tap wandering fireflies for sparks,
                or discover all {ENCHANTED_RELICS.length} hidden relics.
              </p>

              <div className="console-section-label">
                DISCOVERED RELICS ({discoveredIds.length} / {ENCHANTED_RELICS.length})
              </div>
              <div className="field-guide-grid">
                {ENCHANTED_RELICS.map((relic) => {
                  const found = discoveredIds.includes(relic.id);
                  return (
                    <button
                      key={relic.id}
                      type="button"
                      className={`guide-relic-item ${found ? 'is-found' : ''}`}
                      onClick={() => {
                        onToggleGuide();
                        onNavigateRealm(relic.realmId);
                      }}
                    >
                      <div className="guide-relic-head">
                        <span className="guide-relic-dot" style={{ backgroundColor: found ? relic.color : 'rgba(200,182,255,0.22)' }} />
                        <strong>{found ? relic.name : 'Undiscovered Relic'}</strong>
                      </div>
                      <small>{relic.realmLabel} · Jump to realm →</small>
                    </button>
                  );
                })}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

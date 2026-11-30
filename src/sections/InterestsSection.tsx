import { AnimatePresence, motion } from 'framer-motion';
import { Compass } from 'lucide-react';
import { INTERESTS } from '../data/interests';

interface InterestsSectionProps {
  selectedId: string;
  onSelectInterest: (id: string) => void;
}

export default function InterestsSection({
  selectedId,
  onSelectInterest,
}: InterestsSectionProps) {
  const activeInterest =
    INTERESTS.find((item) => item.id === selectedId) ?? INTERESTS[0];

  return (
    <section id="interests" className="world-section interests-section">
      <div className="section-container">
        <div className="section-kicker">
          <span>✧</span> 04 — THE CONSTELLATION OBSERVATORY · INTERESTS
        </div>

        <div className="interests-header">
          <h2 className="section-title">
            Following the
            <br />
            <em>curiosity constellation.</em>
          </h2>
          <p className="interests-subtitle">
            Areas I am actively exploring and learning through curiosity—select any star
            in the 3D constellation or orbital index to illuminate its orbit.
          </p>
        </div>

        <div className="interests-layout">
          {/* Left Interactive Constellation Selector & Focus Panel */}
          <div className="constellation-panel">
            <div className="constellation-node-grid" role="tablist" aria-label="Curiosity areas">
              {INTERESTS.map((node) => {
                const isSelected = node.id === activeInterest.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    className={`constellation-pill ${isSelected ? 'is-active' : ''}`}
                    onClick={() => onSelectInterest(node.id)}
                  >
                    <span
                      className="pill-star-dot"
                      style={{
                        backgroundColor: node.color,
                        boxShadow: isSelected ? `0 0 12px ${node.glowColor}` : 'none',
                      }}
                    />
                    <span className="pill-idx">{node.index}</span>
                    <span className="pill-label">{node.shortLabel}</span>
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeInterest.id}
                className="constellation-focus-card"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="focus-card-top">
                  <span className="focus-index">NODE {activeInterest.index}</span>
                  <span className="focus-badge">
                    <Compass size={12} aria-hidden="true" /> EXPLORING
                  </span>
                </div>

                <h3>{activeInterest.name}</h3>
                <p className="focus-note">{activeInterest.explorationNote}</p>

                <blockquote className="focus-question">
                  “{activeInterest.curiosityQuestion}”
                </blockquote>

                <div className="focus-connections">
                  <span>LINKED ORBITS:</span>
                  {activeInterest.connectedTo.map((targetId) => {
                    const target = INTERESTS.find((i) => i.id === targetId);
                    if (!target) return null;
                    return (
                      <button
                        key={target.id}
                        type="button"
                        className="linked-orbit-btn"
                        onClick={() => onSelectInterest(target.id)}
                      >
                        {target.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right Open Space for 3D Constellation */}
          <div className="constellation-canvas-window" aria-hidden="true">
            <div className="window-reticle-label">
              SELECT ANY CELESTIAL NODE IN 3D SPACE
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

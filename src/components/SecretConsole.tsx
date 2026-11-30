import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, X } from 'lucide-react';
import { ATMOSPHERE_PRESETS, type AtmospherePreset } from '../data/portfolio';

interface SecretConsoleProps {
  open: boolean;
  atmosphereId: AtmospherePreset['id'];
  supernovaUnlocked: boolean;
  onSelectAtmosphere: (id: AtmospherePreset['id']) => void;
  onTriggerSupernova: () => void;
  onClose: () => void;
}

export default function SecretConsole({
  open,
  atmosphereId,
  supernovaUnlocked,
  onSelectAtmosphere,
  onTriggerSupernova,
  onClose,
}: SecretConsoleProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="secret-console-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.aside
            className="secret-console-panel"
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            aria-label="Richa Shukla Hidden Celestial Console"
          >
            <div className="console-head">
              <span className="console-badge">
                <Sparkles size={13} /> RICHA SHUKLA // SECRET ARCHIVE
              </span>
              <button
                type="button"
                className="console-close"
                onClick={onClose}
                aria-label="Close secret console"
              >
                <X size={16} />
              </button>
            </div>

            <p className="console-note">
              You discovered the hidden celestial console. Shift the atmospheric
              spectrum of the garden or awaken full-bloom resonance.
            </p>

            <div className="console-section-label">ATMOSPHERE SPECTRUM</div>
            <div className="console-presets">
              {Object.values(ATMOSPHERE_PRESETS).map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className={`console-preset-btn ${atmosphereId === preset.id ? 'is-active' : ''}`}
                  onClick={() => onSelectAtmosphere(preset.id)}
                >
                  <span
                    className="preset-swatch"
                    style={{
                      background: `linear-gradient(135deg, ${preset.primaryLight}, ${preset.secondaryLight})`,
                    }}
                  />
                  <div>
                    <strong>{preset.name}</strong>
                    <small>{preset.subtitle}</small>
                  </div>
                </button>
              ))}
            </div>

            <button
              type="button"
              className="console-bloom-btn"
              onClick={onTriggerSupernova}
            >
              {supernovaUnlocked
                ? '✧ FULL CELESTIAL BLOOM ACTIVE'
                : 'AWAKEN SUPERNOVA BLOOM'}
            </button>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

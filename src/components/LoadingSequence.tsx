import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface LoadingSequenceProps {
  reducedMotion: boolean;
  onComplete: () => void;
}

export default function LoadingSequence({
  reducedMotion,
  onComplete,
}: LoadingSequenceProps) {
  const [visible, setVisible] = useState(!reducedMotion);
  const [phase, setPhase] = useState<'dust' | 'bloom' | 'identity'>('dust');

  useEffect(() => {
    if (reducedMotion) {
      onComplete();
      return;
    }

    const t1 = window.setTimeout(() => setPhase('bloom'), 320);
    const t2 = window.setTimeout(() => setPhase('identity'), 950);
    const t3 = window.setTimeout(() => {
      setVisible(false);
      onComplete();
    }, 2050);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [reducedMotion, onComplete]);

  const handleSkip = () => {
    setVisible(false);
    onComplete();
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="celestial-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] } }}
          role="status"
          aria-live="polite"
          aria-label="Loading Richa Shukla portfolio"
        >
          <div className="loader-ambient-glow" />

          {/* Procedural SVG unfolding botanical sigil */}
          <motion.div
            className="loader-bloom-sigil"
            initial={{ scale: 0.55, opacity: 0 }}
            animate={{
              scale: phase === 'dust' ? 0.75 : 1,
              opacity: phase === 'dust' ? 0.35 : 1,
              rotate: phase === 'identity' ? 18 : 0,
            }}
            transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
          >
            <svg viewBox="0 0 120 120" className="loader-svg" aria-hidden="true">
              {[0, 60, 120, 180, 240, 300].map((deg, idx) => (
                <motion.path
                  key={deg}
                  d="M60 60 C46 38, 48 16, 60 8 C72 16, 74 38, 60 60 Z"
                  fill="none"
                  stroke="url(#petalGrad)"
                  strokeWidth="1"
                  strokeDasharray={140}
                  transform={`rotate(${deg} 60 60)`}
                  initial={{ strokeDashoffset: 140, opacity: 0 }}
                  animate={{ strokeDashoffset: 0, opacity: 0.85 }}
                  transition={{ duration: 0.9, delay: idx * 0.06 }}
                />
              ))}
              <circle cx="60" cy="60" r="4" fill="#faf7ff" />
              <circle cx="60" cy="60" r="19" fill="none" stroke="rgba(216,198,255,0.28)" strokeWidth="0.7" />
              <defs>
                <linearGradient id="petalGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#faf7ff" />
                  <stop offset="50%" stopColor="#c8b6ff" />
                  <stop offset="100%" stopColor="#f2bfd8" />
                </linearGradient>
              </defs>
            </svg>
          </motion.div>

          <motion.div
            className="loader-identity"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: phase === 'dust' ? 0.35 : 1, y: 0 }}
            transition={{ duration: 0.65 }}
          >
            <span className="loader-brand">Richa Shukla</span>
            <span className="loader-sub">A LITTLE CORNER OF MY UNIVERSE</span>
          </motion.div>

          <div className="loader-progress-track">
            <motion.div
              className="loader-progress-fill"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 1.85, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>

          <button
            type="button"
            className="loader-skip"
            onClick={handleSkip}
          >
            SKIP INTRO →
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

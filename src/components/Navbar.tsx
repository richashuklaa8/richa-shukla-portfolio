import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Sparkles, X } from 'lucide-react';
import { NAV_ITEMS, type SectionId } from '../data/portfolio';

interface NavbarProps {
  activeSection: SectionId;
  scrollProgress: number;
  inspectMode: boolean;
  onToggleInspect: () => void;
  onNavigate: (id: string) => void;
}

export default function Navbar({
  activeSection,
  scrollProgress,
  inspectMode,
  onToggleInspect,
  onNavigate,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth > 1024) setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <>
      <div
        className="scroll-progress-bar"
        style={{ transform: `scaleX(${scrollProgress})` }}
        aria-hidden="true"
      />

      <header className="celestial-navbar">
        <button
          type="button"
          className="nav-brand"
          onClick={() => handleLinkClick('home')}
          aria-label="Richa Shukla — Return to Home"
        >
          <span className="nav-brand-sigil" aria-hidden="true">✧</span>
          <span className="nav-brand-text">Richa Shukla</span>
        </button>

        <nav className="nav-links" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-link-item ${isActive ? 'is-active' : ''}`}
                onClick={() => handleLinkClick(item.id)}
              >
                <span className="nav-dot" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="nav-right">
          <button
            type="button"
            className={`nav-inspect-pill ${inspectMode ? 'is-active' : ''}`}
            onClick={onToggleInspect}
            title="Toggle Close-Up 3D Flower Inspection Mode"
          >
            <Sparkles size={13} aria-hidden="true" />
            <span>{inspectMode ? 'EXIT INSPECT' : 'INSPECT BLOOM'}</span>
          </button>

          <button
            type="button"
            className="nav-mobile-toggle"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="mobile-nav-drawer"
            initial={{ opacity: 0, y: -18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mobile-nav-inner">
              <div className="mobile-nav-label">CELESTIAL INDEX</div>
              <div className="mobile-nav-list">
                {NAV_ITEMS.map((item, idx) => (
                  <motion.button
                    key={item.id}
                    type="button"
                    className={`mobile-nav-link ${activeSection === item.id ? 'is-active' : ''}`}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.04 * idx }}
                    onClick={() => handleLinkClick(item.id)}
                  >
                    <span className="mobile-nav-idx">{item.index}</span>
                    <span className="mobile-nav-title">{item.label}</span>
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

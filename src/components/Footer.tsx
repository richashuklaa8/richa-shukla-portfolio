import { useState } from 'react';
import { ArrowUp } from 'lucide-react';

interface FooterProps {
  onBackToTop: () => void;
  onOpenConsole: () => void;
}

export default function Footer({ onBackToTop, onOpenConsole }: FooterProps) {
  const [sparked, setSparked] = useState(false);

  const handleSigilClick = () => {
    setSparked(true);
    onOpenConsole();
    window.setTimeout(() => setSparked(false), 1200);
  };

  return (
    <footer className="celestial-footer">
      <div className="footer-left">
        <button
          type="button"
          className={`footer-sigil-btn ${sparked ? 'is-sparked' : ''}`}
          onClick={handleSigilClick}
          title="Open the hidden atmosphere archive (Easter Egg — or type 'richa')"
          aria-label="Open hidden atmosphere console"
        >
          ✧
        </button>
        <span className="footer-brand">Richa Shukla</span>
      </div>

      <span className="footer-copy">
        © {new Date().getFullYear()} RICHA SHUKLA · CRAFTED WITH CURIOSITY & STARLIGHT
      </span>

      <button
        type="button"
        className="footer-top-btn"
        onClick={onBackToTop}
      >
        <span>RETURN TO TOP</span>
        <ArrowUp size={13} aria-hidden="true" />
      </button>
    </footer>
  );
}

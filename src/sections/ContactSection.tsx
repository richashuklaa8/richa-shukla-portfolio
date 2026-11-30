import { ArrowUpRight, Code2, Github, Linkedin, Mail } from 'lucide-react';
import { CONTACT_CONTENT } from '../data/portfolio';
import MagneticButton from '../components/MagneticButton';

export default function ContactSection() {
  const getIcon = (label: string) => {
    switch (label) {
      case 'GitHub':
        return <Github size={15} aria-hidden="true" />;
      case 'LinkedIn':
        return <Linkedin size={15} aria-hidden="true" />;
      case 'LeetCode':
        return <Code2 size={15} aria-hidden="true" />;
      case 'Email':
        return <Mail size={15} aria-hidden="true" />;
      default:
        return <span className="x-glyph" aria-hidden="true">𝕏</span>;
    }
  };

  return (
    <section id="contact" className="world-section contact-section">
      <div className="section-container contact-container">
        <div className="contact-sanctuary-badge">
          <span className="sanctuary-pulse" aria-hidden="true" />
          <span>{CONTACT_CONTENT.kicker}</span>
        </div>

        <h2 className="contact-headline">
          {CONTACT_CONTENT.headlineLead}
          <br />
          <em>{CONTACT_CONTENT.headlineAccent}</em>
        </h2>

        <p className="contact-closing">{CONTACT_CONTENT.closingStatement}</p>

        <div className="contact-primary-cta">
          <MagneticButton
            href={`mailto:${CONTACT_CONTENT.email}`}
            className="btn-celestial-primary btn-sanctuary-mail"
          >
            <Mail size={15} aria-hidden="true" />
            <span>{CONTACT_CONTENT.email}</span>
            <ArrowUpRight size={14} aria-hidden="true" />
          </MagneticButton>
        </div>

        <div className="contact-links-grid" aria-label="Social and developer profiles">
          {CONTACT_CONTENT.links.map((link) => (
            <MagneticButton
              key={link.label}
              href={link.url}
              target={link.kind === 'external' ? '_blank' : undefined}
              rel={link.kind === 'external' ? 'noreferrer' : undefined}
              className="contact-orbit-link"
              strength={0.2}
            >
              <div className="orbit-link-top">
                {getIcon(link.label)}
                <span>{link.label}</span>
              </div>
              <div className="orbit-link-handle">
                <span>{link.handle}</span>
                <ArrowUpRight size={12} aria-hidden="true" />
              </div>
            </MagneticButton>
          ))}
        </div>
      </div>
    </section>
  );
}

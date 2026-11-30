import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Sparkles } from 'lucide-react';
import { ABOUT_CONTENT } from '../data/portfolio';

gsap.registerPlugin(ScrollTrigger);

interface AboutSectionProps {
  reducedMotion: boolean;
}

export default function AboutSection({ reducedMotion }: AboutSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.about-reveal', {
        y: 28,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 74%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section id="about" ref={sectionRef} className="world-section about-section">
      <div className="section-container">
        <div className="section-kicker about-reveal">
          <span>✧</span> {ABOUT_CONTENT.kicker}
        </div>

        <div className="about-layout">
          <div className="about-lead-col about-reveal">
            <h2 className="section-title">
              {ABOUT_CONTENT.headlineLead}
              <br />
              <em>{ABOUT_CONTENT.headlineAccent}</em>
            </h2>

            <div className="about-seal">
              <Sparkles size={16} aria-hidden="true" />
              <span>
                FIRST-YEAR CSE-AI
                <br />
                CURIOUS BUILDER
              </span>
            </div>
          </div>

          <div className="about-body-col">
            <div className="about-manifesto about-reveal">
              <p className="about-quote">{ABOUT_CONTENT.introParagraphs[0]}</p>
              <p className="about-prose">{ABOUT_CONTENT.introParagraphs[1]}</p>
              <p className="about-prose">{ABOUT_CONTENT.introParagraphs[2]}</p>
            </div>

            <div className="about-facets">
              {ABOUT_CONTENT.facets.map((facet) => (
                <article key={facet.label} className="facet-panel about-reveal">
                  <div className="facet-label">{facet.label}</div>
                  <h3>{facet.title}</h3>
                  <p>{facet.detail}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

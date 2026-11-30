import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { JOURNEY_MILESTONES } from '../data/journey';

gsap.registerPlugin(ScrollTrigger);

interface JourneySectionProps {
  reducedMotion: boolean;
  activeMilestoneId?: string | null;
  onSelectMilestone?: (id: string) => void;
}

export default function JourneySection({
  reducedMotion,
  activeMilestoneId,
  onSelectMilestone,
}: JourneySectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const railFillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      if (railFillRef.current) {
        gsap.fromTo(
          railFillRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: '.journey-timeline-wrap',
              start: 'top 72%',
              end: 'bottom 68%',
              scrub: 0.6,
            },
          }
        );
      }

      gsap.from('.journey-node-card', {
        x: 26,
        opacity: 0,
        duration: 0.75,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.journey-timeline-wrap',
          start: 'top 76%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section id="journey" ref={sectionRef} className="world-section journey-section">
      <div className="section-container">
        <div className="section-kicker">
          <span>✧</span> 03 — THE STARLIGHT PATH · EXPERIENCE & JOURNEY
        </div>

        <div className="journey-header">
          <h2 className="section-title">
            Checkpoints along
            <br />
            <em>an evolving orbit.</em>
          </h2>
          <p className="journey-intro">
            From first-year foundations in Computer Science & AI to design volunteering
            and building under hackathon pressure—click any starlight beacon or milestone below.
          </p>
        </div>

        <div className="journey-timeline-wrap">
          <div className="journey-rail" aria-hidden="true">
            <div ref={railFillRef} className="journey-rail-fill" />
          </div>

          <div className="journey-nodes">
            {JOURNEY_MILESTONES.map((item) => {
              const isSelected = activeMilestoneId === item.id;
              return (
                <article
                  key={item.id}
                  className={`journey-node-card ${isSelected ? 'is-focused' : ''}`}
                  onClick={() => onSelectMilestone?.(item.id)}
                >
                  <div className="journey-node-beacon" aria-hidden="true">
                    <span className="beacon-core" />
                  </div>

                  <div className="journey-node-content">
                    <div className="journey-node-meta">
                      <span className="journey-period">{item.period}</span>
                      <span className="journey-kind">{item.kind}</span>
                    </div>

                    <h3>{item.title}</h3>
                    <div className="journey-context">{item.context}</div>
                    <p>{item.description}</p>

                    <div className="journey-tags">
                      {item.tags.map((tag) => (
                        <span key={tag} className="journey-tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

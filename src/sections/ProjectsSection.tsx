import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Info } from 'lucide-react';
import { PROJECTS } from '../data/projects';
import MagneticButton from '../components/MagneticButton';

interface ProjectsSectionProps {
  activeIndex: number;
  onSelectProject: (index: number) => void;
}

export default function ProjectsSection({
  activeIndex,
  onSelectProject,
}: ProjectsSectionProps) {
  const [showTechNote, setShowTechNote] = useState(false);
  const activeProject = PROJECTS[activeIndex];

  const handlePrev = () => {
    onSelectProject((activeIndex - 1 + PROJECTS.length) % PROJECTS.length);
    setShowTechNote(false);
  };

  const handleNext = () => {
    onSelectProject((activeIndex + 1) % PROJECTS.length);
    setShowTechNote(false);
  };

  return (
    <section id="projects" className="world-section projects-section">
      <div className="section-container">
        <div className="section-kicker">
          <span>✧</span> 02 — THE ARTIFACT GARDEN · PROJECTS
        </div>

        <div className="projects-header-row">
          <h2 className="section-title">
            Digital <em>artifacts,</em>
            <br />
            built to explore.
          </h2>
          <p className="projects-subtitle">
            Each project manifests as a distinct 3D sculpture in orbit. Select an
            artifact in space or use the orbital index to inspect its architecture.
          </p>
        </div>

        <div className="projects-stage-grid">
          {/* Left Editorial Artifact Portal */}
          <div className="artifact-inspector-card">
            {/* Orbital index pills */}
            <div className="orbital-selector" role="tablist" aria-label="Select project artifact">
              {PROJECTS.map((project, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={project.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    className={`orbital-tab ${isSelected ? 'is-active' : ''}`}
                    onClick={() => {
                      onSelectProject(idx);
                      setShowTechNote(false);
                    }}
                  >
                    <span className="orbital-tab-idx">{project.index}</span>
                    <span className="orbital-tab-name">{project.name}</span>
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeProject.id}
                className="artifact-detail-body"
                initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="artifact-meta-row">
                  <span className="artifact-category">{activeProject.category}</span>
                  <span className="artifact-metaphor">{activeProject.metaphor}</span>
                </div>

                <h3 className="artifact-title">{activeProject.name}</h3>

                <p className="artifact-desc">{activeProject.description}</p>

                <div className="artifact-stack-list" aria-label="Technologies">
                  {activeProject.technologies.map((tech, i) => (
                    <motion.span
                      key={tech}
                      className="tech-pill"
                      initial={{ opacity: 0, scale: 0.92 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.04 * i }}
                    >
                      {tech}
                    </motion.span>
                  ))}
                </div>

                <div className="artifact-note-toggle">
                  <button
                    type="button"
                    className="note-expand-btn"
                    onClick={() => setShowTechNote((v) => !v)}
                    aria-expanded={showTechNote}
                  >
                    <Info size={13} aria-hidden="true" />
                    <span>{showTechNote ? 'HIDE SCOPE NOTE' : 'PROJECT SCOPE & STATUS'}</span>
                  </button>

                  <AnimatePresence>
                    {showTechNote && (
                      <motion.p
                        className="artifact-honest-note"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.28 }}
                      >
                        {activeProject.honestNote}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>

                <div className="artifact-footer-actions">
                  <MagneticButton
                    href={activeProject.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-celestial-primary"
                  >
                    <span>VIEW ON GITHUB</span>
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </MagneticButton>

                  <div className="artifact-arrows">
                    <button
                      type="button"
                      className="orbital-arrow-btn"
                      onClick={handlePrev}
                      aria-label="Previous project artifact"
                    >
                      <ArrowLeft size={15} />
                    </button>
                    <span className="orbital-counter">
                      {activeProject.index} / 0{PROJECTS.length}
                    </span>
                    <button
                      type="button"
                      className="orbital-arrow-btn"
                      onClick={handleNext}
                      aria-label="Next project artifact"
                    >
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right Transparent Viewport Window for 3D Artifact Orbit */}
          <div className="artifact-canvas-window" aria-hidden="true">
            <div className="window-reticle-label">
              ORBITING ARTIFACT · CLICK ANY SCULPTURE TO FOCUS
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

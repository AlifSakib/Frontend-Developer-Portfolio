import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'motion/react';
import type { Project } from './types';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { TechMarquee } from './components/TechMarquee';
import { About } from './components/About';
import { WorkHighlights } from './components/WorkHighlights';
import { Projects } from './components/Projects';
import { Experience } from './components/Experience';
import { Skills } from './components/Skills';
import { QuoteBand } from './components/QuoteBand';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { AnnotateLayer } from './components/AnnotateLayer';
import { trackEvent } from './utils/analytics';
import { useSpotlight } from './utils/useSpotlight';

// The project modal (and its interactive demos) is only loaded when a visitor opens it
const ProjectModal = React.lazy(() => import('./components/ProjectModal').then((m) => ({ default: m.ProjectModal })));
const CommandPalette = React.lazy(() => import('./components/CommandPalette').then((m) => ({ default: m.CommandPalette })));

export default function App() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const openProject = useCallback((project: Project) => {
    trackEvent('project_view', 'Projects', project.title);
    setSelectedProject(project);
  }, []);
  const closeProject = useCallback(() => setSelectedProject(null), []);

  const [paletteOpen, setPaletteOpen] = useState(false);
  const closePalette = useCallback(() => setPaletteOpen(false), []);
  const [annotating, setAnnotating] = useState(false);
  const startAnnotate = useCallback(() => setAnnotating(true), []);

  useSpotlight();

  // Ctrl/⌘ + K opens the command menu from anywhere
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#main"
        className="sr-only z-50 rounded-full bg-zinc-900 px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
      >
        Skip to content
      </a>
      <Navbar onOpenPalette={() => setPaletteOpen(true)} />

      <main id="main">
        <Hero />
        <TechMarquee />
        <About />
        <WorkHighlights />
        <Projects onSelectProject={openProject} />
        <Experience />
        <Skills />
        <QuoteBand />
        <Contact />
      </main>

      <Footer />
      <AnnotateLayer active={annotating} onActiveChange={setAnnotating} />

      <React.Suspense fallback={null}>
        <AnimatePresence>
          {selectedProject && <ProjectModal key={selectedProject.id} project={selectedProject} onClose={closeProject} />}
        </AnimatePresence>
        <AnimatePresence>
          {paletteOpen && (
            <CommandPalette onClose={closePalette} onSelectProject={openProject} onStartAnnotate={startAnnotate} />
          )}
        </AnimatePresence>
      </React.Suspense>
    </MotionConfig>
  );
}

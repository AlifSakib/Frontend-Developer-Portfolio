import React, { useCallback, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { WorkHighlights } from './components/WorkHighlights';
import { Projects } from './components/Projects';
import { Experience } from './components/Experience';
import { AiUse } from './components/AiUse';
import { Skills } from './components/Skills';
import { QuoteBand } from './components/QuoteBand';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { AnnotateLayer } from './components/AnnotateLayer';
import { useProjectRoute } from './lib/useProjectRoute';
import { trackEvent } from './utils/analytics';

// Dialogs (and the project demos inside them) load only when a visitor opens one
const ProjectModal = React.lazy(() => import('./components/ProjectModal').then((m) => ({ default: m.ProjectModal })));
const CommandPalette = React.lazy(() => import('./components/CommandPalette').then((m) => ({ default: m.CommandPalette })));

export default function App() {
  const { project, open: openProject, close: closeProject } = useProjectRoute();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const closePalette = useCallback(() => setPaletteOpen(false), []);
  const [annotating, setAnnotating] = useState(false);
  const startAnnotate = useCallback(() => {
    trackEvent('annotate_open', 'Engagement');
    setAnnotating(true);
  }, []);

  // Ctrl/⌘ + K opens the command menu from anywhere, except on top of another dialog
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'k') return;
      e.preventDefault();
      if (!project) setPaletteOpen((open) => !open);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project]);

  return (
    <>
      <a href="#main" className="sr-only z-50 rounded-lg bg-ink px-4 py-2 text-page focus:not-sr-only focus:fixed focus:top-3 focus:left-4">
        Skip to content
      </a>
      <Navbar onOpenPalette={() => setPaletteOpen(true)} onStartAnnotate={startAnnotate} />

      <main id="main">
        <Hero />
        <WorkHighlights />
        <Projects onSelectProject={openProject} />
        <About />
        <Experience />
        <AiUse />
        <Skills onSelectProject={openProject} />
        <QuoteBand />
        <Contact />
      </main>

      <Footer />
      <AnnotateLayer active={annotating} onActiveChange={setAnnotating} />

      <React.Suspense fallback={null}>
        {project && <ProjectModal project={project} onClose={closeProject} onSelectProject={openProject} />}
        {paletteOpen && <CommandPalette onClose={closePalette} onSelectProject={openProject} onStartAnnotate={startAnnotate} />}
      </React.Suspense>
    </>
  );
}

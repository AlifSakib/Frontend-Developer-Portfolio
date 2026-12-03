import React, { useCallback, useState } from 'react';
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
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { trackEvent } from './utils/analytics';

// The project modal (and its interactive demos) is only loaded when a visitor opens it
const ProjectModal = React.lazy(() => import('./components/ProjectModal').then((m) => ({ default: m.ProjectModal })));

// The inline script in index.html applies the saved theme before first paint;
// toggling just flips the `dark` class and remembers the choice.
function toggleTheme() {
  const next = !document.documentElement.classList.contains('dark');
  document.documentElement.classList.toggle('dark', next);
  try {
    localStorage.setItem('portfolio_dark_mode', JSON.stringify(next));
  } catch {
    // ignore unavailable storage
  }
}

export default function App() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const openProject = useCallback((project: Project) => {
    trackEvent('project_view', 'Projects', project.title);
    setSelectedProject(project);
  }, []);
  const closeProject = useCallback(() => setSelectedProject(null), []);

  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#main"
        className="sr-only z-50 rounded-full bg-zinc-900 px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
      >
        Skip to content
      </a>
      <Navbar onToggleTheme={toggleTheme} />

      <main id="main">
        <Hero />
        <TechMarquee />
        <About />
        <WorkHighlights />
        <Projects onSelectProject={openProject} />
        <Experience />
        <Skills />
        <Contact />
      </main>

      <Footer />

      <React.Suspense fallback={null}>
        <AnimatePresence>
          {selectedProject && <ProjectModal key={selectedProject.id} project={selectedProject} onClose={closeProject} />}
        </AnimatePresence>
      </React.Suspense>
    </MotionConfig>
  );
}

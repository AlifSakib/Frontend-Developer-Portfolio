import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, X } from 'lucide-react';
import type { Project } from '../types';
import { projects } from '../data/portfolioData';
import { trackEvent } from '../utils/analytics';
import { buttonStyles, linkStyle } from './ui';
import { AnalyticsDemo } from './demos/AnalyticsDemo';
import { KanbanDemo } from './demos/KanbanDemo';
import { WeatherDemo } from './demos/WeatherDemo';
import { DocuCanvasDemo } from './demos/DocuCanvasDemo';
import { GiftGenieDemo } from './demos/GiftGenieDemo';

interface ProjectModalProps {
  project: Project;
  onClose: () => void;
  onSelectProject: (project: Project) => void;
}

const DEMOS: Record<NonNullable<Project['interactiveDemoId']>, React.FC> = {
  analytics: AnalyticsDemo,
  kanban: KanbanDemo,
  weather: WeatherDemo,
  docucanvas: DocuCanvasDemo,
  'gift-genie': GiftGenieDemo,
};

type Tab = 'overview' | 'demo';

export const ProjectModal: React.FC<ProjectModalProps> = ({ project, onClose, onSelectProject }) => {
  const [tab, setTab] = useState<Tab>('overview');
  const dialogRef = useRef<HTMLDialogElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const Demo = project.interactiveDemoId ? DEMOS[project.interactiveDemoId] : null;
  const next = projects[(projects.indexOf(project) + 1) % projects.length];

  // The native dialog handles focus trapping and Escape. Layout effect: it must close before
  // React removes it from the page, or the browser can't return focus to the opener.
  useLayoutEffect(() => {
    const dialog = dialogRef.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  useEffect(() => {
    setTab('overview');
    scrollRef.current?.scrollTo(0, 0);
  }, [project]);

  const tabButton = (id: Tab, label: string) => (
    <button
      type="button"
      role="tab"
      id={`tab-${id}`}
      aria-selected={tab === id}
      aria-controls="project-panel"
      tabIndex={tab === id ? 0 : -1}
      onClick={() => setTab(id)}
      className={`-mb-px border-b-3 px-1 pt-1 pb-2.5 font-semibold transition-colors ${tab === id ? 'border-pen' : 'border-transparent text-muted hover:text-ink'}`}
    >
      {label}
    </button>
  );

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="project-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClose={() => dialogRef.current && !dialogRef.current.open && onClose()}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="drawer-in m-auto h-dvh max-h-none w-full max-w-none overflow-hidden bg-page p-0 text-ink sm:h-[min(56rem,92dvh)] sm:w-[min(64rem,calc(100vw-3rem))] sm:rounded-xl"
    >
      <div className="flex h-full flex-col">
        <div className="border-b border-line px-5 pt-4 sm:px-8 sm:pt-6">
          <div className="flex items-start justify-between gap-4">
            <h2 id="project-modal-title" className="text-3xl font-bold tracking-tight">
              {project.title}
            </h2>
            <button type="button" onClick={onClose} className="-mr-2 grid h-11 w-11 shrink-0 place-items-center rounded-md text-muted hover:bg-canvas hover:text-ink" aria-label="Close">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div
            className="mt-3 flex gap-6"
            role="tablist"
            aria-label={project.title}
            onKeyDown={(e) => {
              if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
              const other: Tab = tab === 'overview' ? 'demo' : 'overview';
              setTab(other);
              document.getElementById(`tab-${other}`)?.focus();
            }}
          >
            {tabButton('overview', 'Overview')}
            {Demo && tabButton('demo', 'Try a demo')}
          </div>
        </div>

        <div ref={scrollRef} id="project-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} tabIndex={0} className="flex-1 overflow-y-auto px-5 py-6 focus-visible:-outline-offset-2 sm:px-8 sm:py-8">
          {tab === 'demo' && Demo ? (
            <>
              <p className="mb-5 text-muted">
                A cut-down version with sample data.{' '}
                <a href={project.liveUrl} target="_blank" rel="noreferrer" className={linkStyle}>
                  The live site
                </a>{' '}
                has everything.
              </p>
              <Demo />
            </>
          ) : (
            <>
              <p className="max-w-2xl text-xl leading-relaxed">{project.description}</p>
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => trackEvent('project_live_click', 'Projects', project.title)}
                  className={buttonStyles.primary}
                >
                  Open live site <ArrowUpRight className="h-4 w-4" aria-hidden />
                </a>
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => trackEvent('project_code_click', 'Projects', project.title)}
                  className={linkStyle}
                >
                  Source code
                </a>
              </div>
              <img src={project.image} alt={`Screenshot of ${project.title}`} width={1400} height={663} className="mt-8 w-full rounded-lg border border-line" />

              <div className="mt-8 grid gap-x-12 gap-y-8 md:grid-cols-[1.5fr_1fr]">
                <div>
                  <h3 className="text-xl font-bold">Key features</h3>
                  <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed marker:text-pen">
                    {project.keyFeatures.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-6">
                  <div>
                    <h3 className="text-xl font-bold">Built with</h3>
                    <p className="mt-3 leading-relaxed">{project.techStack.join(', ')}</p>
                  </div>
                  {project.architectureNotes && (
                    <div>
                      <h3 className="text-xl font-bold">How it works</h3>
                      <p className="mt-3 leading-relaxed">{project.architectureNotes}</p>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
          <p className="mt-10 border-t border-line pt-5">
            <button type="button" onClick={() => onSelectProject(next)} className={`${linkStyle} inline-flex items-center gap-1.5`}>
              Next: {next.title} <ArrowRight className="h-4 w-4" aria-hidden />
            </button>
          </p>
        </div>
      </div>
    </dialog>
  );
};

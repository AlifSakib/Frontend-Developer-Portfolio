import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { X, ArrowUpRight, Github, CheckCircle2, Play, LayoutGrid } from 'lucide-react';
import type { Project } from '../types';
import { AnalyticsDemo } from './demos/AnalyticsDemo';
import { KanbanDemo } from './demos/KanbanDemo';
import { WeatherDemo } from './demos/WeatherDemo';
import { DocuCanvasDemo } from './demos/DocuCanvasDemo';
import { GiftGenieDemo } from './demos/GiftGenieDemo';

interface ProjectModalProps {
  project: Project;
  onClose: () => void;
}

const DEMOS: Record<NonNullable<Project['interactiveDemoId']>, React.FC> = {
  analytics: AnalyticsDemo,
  kanban: KanbanDemo,
  weather: WeatherDemo,
  docucanvas: DocuCanvasDemo,
  'gift-genie': GiftGenieDemo,
};

export const ProjectModal: React.FC<ProjectModalProps> = ({ project, onClose }) => {
  const [tab, setTab] = useState<'overview' | 'demo'>('overview');
  const dialogRef = useRef<HTMLDivElement>(null);
  const Demo = project.interactiveDemoId ? DEMOS[project.interactiveDemoId] : null;

  // Close on Escape, lock page scroll, keep focus inside the dialog
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus();
    };
  }, [onClose]);

  const tabClass = (active: boolean) =>
    `inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
      active
        ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
        : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800'
    }`;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
    >
      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        tabIndex={-1}
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.21, 0.47, 0.32, 0.98] }}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-t-3xl bg-white text-zinc-700 shadow-2xl outline-none sm:rounded-3xl dark:bg-zinc-900 dark:text-zinc-300"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-zinc-200 px-6 py-5 dark:border-zinc-800">
          <div>
            <p className="text-xs font-semibold tracking-wider text-brand-600 uppercase dark:text-brand-400">{project.category}</p>
            <h3 id="project-modal-title" className="mt-1 text-2xl font-extrabold text-zinc-900 dark:text-white">
              {project.title}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-white"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {Demo && (
          <div className="flex gap-1 border-b border-zinc-200 px-6 py-3 dark:border-zinc-800" role="tablist">
            <button role="tab" aria-selected={tab === 'overview'} onClick={() => setTab('overview')} className={tabClass(tab === 'overview')}>
              <LayoutGrid className="h-4 w-4" /> Overview
            </button>
            <button role="tab" aria-selected={tab === 'demo'} onClick={() => setTab('demo')} className={tabClass(tab === 'demo')}>
              <Play className="h-4 w-4" /> Try it here
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-6">
          {tab === 'demo' && Demo ? (
            <Demo />
          ) : (
            <div className="space-y-6">
              <img
                src={project.image}
                alt={`Screenshot of ${project.title}`}
                className="aspect-[16/8] w-full rounded-2xl border border-zinc-200 object-cover object-top dark:border-zinc-800"
              />

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
                >
                  Open live site <ArrowUpRight className="h-4 w-4" />
                </a>
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  <Github className="h-4 w-4" /> Source code
                </a>
              </div>

              <div className="grid gap-8 md:grid-cols-[1.4fr_1fr]">
                <div className="space-y-6">
                  <div>
                    <h4 className="text-sm font-bold text-zinc-900 dark:text-white">What it is</h4>
                    <p className="mt-2 text-sm leading-relaxed">{project.description}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-zinc-900 dark:text-white">Key features</h4>
                    <ul className="mt-3 space-y-2.5">
                      {project.keyFeatures.map((f) => (
                        <li key={f} className="flex items-start gap-2.5 text-sm">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <aside className="h-fit space-y-5 rounded-2xl bg-zinc-50 p-5 dark:bg-zinc-800/50">
                  <div>
                    <h4 className="text-xs font-bold tracking-wider text-zinc-500 uppercase">Built with</h4>
                    <ul className="mt-3 flex flex-wrap gap-1.5">
                      {project.techStack.map((t) => (
                        <li key={t} className="rounded-md bg-white px-2 py-0.5 font-mono text-[11px] text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                          {t}
                        </li>
                      ))}
                    </ul>
                  </div>
                  {project.architectureNotes && (
                    <div>
                      <h4 className="text-xs font-bold tracking-wider text-zinc-500 uppercase">How it works</h4>
                      <p className="mt-2 text-sm leading-relaxed">{project.architectureNotes}</p>
                    </div>
                  )}
                </aside>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

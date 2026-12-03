import React from 'react';
import { ArrowUpRight, Github, Maximize2 } from 'lucide-react';
import type { Project } from '../types';
import { projects } from '../data/portfolioData';
import { Reveal, Section, SectionHeading } from './ui';
import { trackEvent } from '../utils/analytics';

interface ProjectsProps {
  onSelectProject: (project: Project) => void;
}

const BrowserFrame: React.FC<{ project: Project; onOpen: () => void }> = ({ project, onOpen }) => (
  <button
    onClick={onOpen}
    className="group/img block w-full overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100 text-left shadow-sm transition-shadow duration-300 hover:shadow-xl dark:border-zinc-800 dark:bg-zinc-800"
    aria-label={`Open details for ${project.title}`}
  >
    <div className="flex items-center gap-1.5 border-b border-zinc-200 bg-white px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900">
      <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
      <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
      <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
      <span className="ml-2 truncate rounded-md bg-zinc-100 px-2 py-0.5 font-mono text-[10px] text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
        {project.liveUrl.replace(/^https?:\/\//, '')}
      </span>
    </div>
    <div className="relative overflow-hidden">
      {project.fullPageImage ? (
        // Tall screenshot: slowly scrolls from top to bottom while hovered
        <img
          src={project.fullPageImage}
          alt={`Screenshot of ${project.title}`}
          loading="lazy"
          decoding="async"
          className="aspect-[16/9] w-full object-cover object-top transition-[object-position] duration-[5000ms] ease-in-out group-hover/img:object-bottom motion-reduce:transition-none"
        />
      ) : (
        <img
          src={project.image}
          alt={`Screenshot of ${project.title}`}
          loading="lazy"
          decoding="async"
          width={1400}
          height={663}
          className="aspect-[16/9] w-full object-cover object-top transition-transform duration-700 group-hover/img:scale-[1.03]"
        />
      )}
      <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-zinc-900/80 px-3 py-1.5 text-xs font-semibold text-white opacity-0 backdrop-blur transition-opacity group-hover/img:opacity-100">
        <Maximize2 className="h-3.5 w-3.5" /> Details & live preview
      </span>
    </div>
  </button>
);

const ProjectLinks: React.FC<{ project: Project; onOpen: () => void }> = ({ project, onOpen }) => (
  <div className="flex flex-wrap items-center gap-2">
    <a
      href={project.liveUrl}
      target="_blank"
      rel="noreferrer"
      onClick={() => trackEvent('project_live_click', 'Projects', project.title)}
      className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
    >
      Live site <ArrowUpRight className="h-4 w-4" />
    </a>
    <a
      href={project.githubUrl}
      target="_blank"
      rel="noreferrer"
      onClick={() => trackEvent('project_code_click', 'Projects', project.title)}
      className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
    >
      <Github className="h-4 w-4" /> Code
    </a>
    <button
      onClick={onOpen}
      className="rounded-full px-3 py-2 text-sm font-semibold text-brand-600 transition hover:bg-brand-50 dark:text-brand-400 dark:hover:bg-brand-950/50"
    >
      Details →
    </button>
  </div>
);

const TechList: React.FC<{ items: string[] }> = ({ items }) => (
  <ul className="flex flex-wrap gap-1.5">
    {items.map((t) => (
      <li key={t} className="rounded-md bg-zinc-100 px-2 py-0.5 font-mono text-[11px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
        {t}
      </li>
    ))}
  </ul>
);

export const Projects: React.FC<ProjectsProps> = ({ onSelectProject }) => {
  const [featured, ...rest] = projects;

  return (
    <Section id="work">
      <SectionHeading
        eyebrow="Selected work"
        title="Side projects"
        description="Side projects where I explore the same problems I solve at work: canvas tools, dashboards, AI features and smooth drag-and-drop."
      />

      {/* Featured project */}
      <Reveal>
        <article className="spotlight grid items-center gap-8 rounded-3xl border border-zinc-200 bg-white p-4 sm:p-6 lg:grid-cols-[1.4fr_1fr] lg:gap-10 dark:border-zinc-800 dark:bg-zinc-900/60">
          <BrowserFrame project={featured} onOpen={() => onSelectProject(featured)} />
          <div className="space-y-4 px-2 pb-2 lg:px-0">
            <span className="inline-flex rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-950/70 dark:text-brand-300">
              Featured · {featured.category}
            </span>
            <h3 className="text-2xl font-extrabold tracking-tight text-zinc-900 sm:text-3xl dark:text-white">{featured.title}</h3>
            <p className="text-base font-medium text-zinc-800 dark:text-zinc-200">{featured.tagline}</p>
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{featured.description}</p>
            <TechList items={featured.techStack} />
            <div className="pt-2">
              <ProjectLinks project={featured} onOpen={() => onSelectProject(featured)} />
            </div>
          </div>
        </article>
      </Reveal>

      {/* Other projects */}
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {rest.map((project, i) => (
          <Reveal key={project.id} delay={(i % 2) * 0.08}>
            <article className="spotlight flex h-full flex-col gap-5 rounded-3xl border border-zinc-200 bg-white p-4 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-zinc-900/5 sm:p-5 dark:border-zinc-800 dark:bg-zinc-900/60">
              <BrowserFrame project={project} onOpen={() => onSelectProject(project)} />
              <div className="flex flex-1 flex-col gap-3 px-1">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-xl font-bold text-zinc-900 dark:text-white">{project.title}</h3>
                  <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{project.category}</span>
                </div>
                <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{project.tagline}</p>
                <TechList items={project.techStack} />
                <div className="mt-auto pt-2">
                  <ProjectLinks project={project} onOpen={() => onSelectProject(project)} />
                </div>
              </div>
            </article>
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-10 text-center">
        <a
          href="https://github.com/AlifSakib?tab=repositories"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-600 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
        >
          <Github className="h-4 w-4" /> More on GitHub <ArrowUpRight className="h-4 w-4" />
        </a>
      </Reveal>
    </Section>
  );
};

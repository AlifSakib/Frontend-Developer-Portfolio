import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { Project } from '../types';
import { profile, projects } from '../data/portfolioData';
import { Section, SectionHeading, TechLine, buttonStyles, linkStyle } from './ui';
import { trackEvent } from '../utils/analytics';

interface ProjectsProps {
  onSelectProject: (project: Project) => void;
}

const ProjectCard: React.FC<{ project: Project; featured?: boolean; onOpen: () => void }> = ({ project, featured, onOpen }) => (
  <article className={`min-w-0 ${featured ? 'grid items-center gap-6 md:col-span-2 lg:grid-cols-[1.6fr_1fr] lg:gap-12' : ''}`}>
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Open ${project.title}`}
      className="group block w-full overflow-hidden rounded-xl border border-line bg-canvas transition-colors hover:border-pen"
    >
      <img
        src={project.image}
        srcSet={`${project.imageSmall} 700w, ${project.image} 1400w`}
        sizes={featured ? '(min-width: 1024px) 740px, 95vw' : '(min-width: 768px) 46vw, 95vw'}
        alt={`Screenshot of ${project.title}`}
        loading="lazy"
        decoding="async"
        width={1400}
        height={663}
        className="aspect-[16/9] w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
      />
    </button>
    <div className={featured ? '' : 'mt-5'}>
      <h3 className={`font-bold tracking-tight ${featured ? 'text-3xl sm:text-4xl' : 'text-2xl'}`}>{project.title}</h3>
      <p className={`mt-2 leading-relaxed ${featured ? 'text-lg' : ''}`}>{project.tagline}</p>
      {featured && <p className="mt-3 leading-relaxed text-muted">{project.description}</p>}
      <TechLine items={project.techStack} className="mt-3" />
      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button type="button" onClick={onOpen} className={buttonStyles.secondary}>
          Details and demo
        </button>
        <a
          href={project.liveUrl}
          target="_blank"
          rel="noreferrer"
          onClick={() => trackEvent('project_live_click', 'Projects', project.title)}
          className={`${linkStyle} inline-flex items-center gap-1`}
        >
          Live site <ArrowUpRight className="h-4 w-4" aria-hidden />
        </a>
        <a
          href={project.githubUrl}
          target="_blank"
          rel="noreferrer"
          onClick={() => trackEvent('project_code_click', 'Projects', project.title)}
          className={linkStyle}
        >
          Code
        </a>
      </div>
    </div>
  </article>
);

export const Projects: React.FC<ProjectsProps> = ({ onSelectProject }) => (
  <Section id="work" className="border-t border-line">
    <SectionHeading
      id="work"
      title="Side projects"
      description="Where I explore the same problems on my own time: canvas tools, dashboards, AI features and smooth drag-and-drop."
    />
    <div className="grid gap-x-10 gap-y-16 md:grid-cols-2">
      {projects.map((project, i) => (
        <ProjectCard key={project.id} project={project} featured={i === 0} onOpen={() => onSelectProject(project)} />
      ))}
    </div>
    <p className="mt-16">
      <a href={`${profile.githubUrl}?tab=repositories`} target="_blank" rel="noreferrer" className={linkStyle}>
        More repositories on GitHub
      </a>
    </p>
  </Section>
);

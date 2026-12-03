import React from 'react';
import { marqueeTech } from '../data/portfolioData';
import { TechIcons } from './TechIcons';

const LABELS: Record<string, string> = {
  react: 'React', nextjs: 'Next.js', typescript: 'TypeScript', javascript: 'JavaScript',
  tailwind: 'Tailwind CSS', redux: 'Redux', reactquery: 'React Query', graphql: 'GraphQL',
  reactflow: 'React Flow', reactkonva: 'React Konva', nodejs: 'Node.js', mui: 'Material-UI',
  vite: 'Vite', git: 'Git', docker: 'Docker',
};

/** An endlessly scrolling strip of the tools I work with. */
export const TechMarquee: React.FC = () => {
  const items = marqueeTech.filter((key) => TechIcons[key]);

  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center gap-3 pr-3" aria-hidden={hidden || undefined}>
      {items.map((key) => {
        const Icon = TechIcons[key];
        return (
          <li
            key={key}
            className="flex items-center gap-2.5 rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-medium whitespace-nowrap text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
          >
            <span className="grid h-6 w-6 place-items-center rounded-md dark:bg-white/90 dark:p-0.5">
              <Icon className="h-5 w-5" />
            </span>
            {LABELS[key]}
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="border-y border-zinc-200/70 bg-zinc-50/60 py-6 dark:border-zinc-800/70 dark:bg-zinc-900/30">
      <p className="sr-only">Technologies I work with</p>
      <div className="mask-fade-x group flex overflow-hidden">
        <div className="flex animate-marquee group-hover:[animation-play-state:paused]">
          {row(false)}
          {row(true)}
        </div>
      </div>
    </div>
  );
};

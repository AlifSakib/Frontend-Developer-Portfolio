import React, { useState } from 'react';
import { techStackList, whereUsed } from '../data/portfolioData';
import type { Project, SkillGroup } from '../types';
import { TechIcons } from './TechIcons';
import { Section, SectionHeading, linkStyle } from './ui';

const GROUP_ORDER: SkillGroup[] = ['Languages & Frameworks', 'State & Data', 'Interactive UI', 'Styling', 'Testing & Tooling', 'AI'];

const tools = techStackList.map((tool) => {
  const used = whereUsed(tool.name);
  return { ...tool, ...used, count: used.jobs.length + used.projects.length };
});

export const Skills: React.FC<{ onSelectProject: (project: Project) => void }> = ({ onSelectProject }) => {
  const [selectedName, setSelectedName] = useState('React');
  const selected = tools.find((t) => t.name === selectedName)!;

  return (
    <Section id="skills" className="border-t border-line">
      <SectionHeading id="skills" title="My toolbox" description="Pick a tool to see where I've used it. The number is how many jobs and side projects it appears in." />

      <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-7">
          {GROUP_ORDER.map((group) => (
            <div key={group} className="grid gap-3 sm:grid-cols-[13rem_1fr]">
              <h3 className="pt-2 font-semibold">{group}</h3>
              <ul className="flex flex-wrap gap-2">
                {tools
                  .filter((t) => t.group === group)
                  .map((tool) => {
                    const Icon = TechIcons[tool.iconKey];
                    const label = (
                      <>
                        {Icon && (
                          <span className="grid h-6 w-6 place-items-center rounded bg-white text-[#14171d]" aria-hidden>
                            <Icon className="h-4.5 w-4.5" />
                          </span>
                        )}
                        {tool.name}
                      </>
                    );
                    const base = 'inline-flex min-h-10 items-center gap-2 rounded-lg border px-3 text-[15px]';
                    return (
                      <li key={tool.name}>
                        {tool.count > 0 ? (
                          <button
                            type="button"
                            aria-pressed={selectedName === tool.name}
                            onClick={() => setSelectedName(tool.name)}
                            className={`${base} font-medium transition-colors ${
                              selectedName === tool.name ? 'border-ink bg-marker text-[#14171d]' : 'border-line bg-surface hover:border-ink'
                            }`}
                          >
                            {label}
                            <span className={`text-sm tabular-nums ${selectedName === tool.name ? '' : 'text-muted'}`}>{tool.count}</span>
                          </button>
                        ) : (
                          <span className={`${base} border-transparent text-muted`}>{label}</span>
                        )}
                      </li>
                    );
                  })}
              </ul>
            </div>
          ))}
        </div>

        <div className="self-start rounded-xl border border-line bg-canvas p-6 lg:sticky lg:top-24" aria-live="polite">
          <h3 className="text-2xl font-bold tracking-tight">{selected.name}</h3>
          {selected.jobs.length > 0 && (
            <>
              <p className="mt-4 text-sm text-muted">At work</p>
              <ul className="mt-1 space-y-1">
                {selected.jobs.map((job) => (
                  <li key={job.id}>
                    <span className="font-semibold">{job.company}</span>
                    <span className="block text-sm text-muted">{job.summary}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
          {selected.projects.length > 0 && (
            <>
              <p className="mt-4 text-sm text-muted">Side projects</p>
              <ul className="mt-1 space-y-1">
                {selected.projects.map((p) => (
                  <li key={p.id}>
                    <button type="button" onClick={() => onSelectProject(p)} className={linkStyle}>
                      {p.title}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </Section>
  );
};

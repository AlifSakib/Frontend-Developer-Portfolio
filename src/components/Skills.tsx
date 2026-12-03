import React from 'react';
import { GraduationCap, Award, ArrowUpRight } from 'lucide-react';
import { techStackList, education, certifications } from '../data/portfolioData';
import type { SkillGroup } from '../types';
import { TechIcons } from './TechIcons';
import { Reveal, Section, SectionHeading } from './ui';

const GROUP_ORDER: SkillGroup[] = ['Languages & Frameworks', 'State & Data', 'Interactive UI', 'Styling', 'Testing & Tooling'];

export const Skills: React.FC = () => (
  <Section id="skills">
    <SectionHeading eyebrow="Skills" title="My toolbox" description="The tools I use day to day, grouped by what they're for." />

    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {GROUP_ORDER.map((group, i) => (
        <Reveal key={group} delay={(i % 3) * 0.06}>
          <div className="spotlight h-full rounded-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/60">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-white">{group}</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {techStackList
                .filter((t) => t.group === group)
                .map((tech) => {
                  const Icon = TechIcons[tech.iconKey];
                  return (
                    <li
                      key={tech.name}
                      className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 py-1 pr-3 pl-1.5 text-sm text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                    >
                      <span className="grid h-6 w-6 place-items-center rounded-full bg-white dark:bg-zinc-100">
                        {Icon ? <Icon className="h-4 w-4" /> : <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />}
                      </span>
                      {tech.name}
                    </li>
                  );
                })}
            </ul>
          </div>
        </Reveal>
      ))}

      {/* Education & certifications share the last grid cell */}
      <Reveal delay={0.12}>
        <div className="spotlight h-full space-y-5 rounded-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/60">
          {education.map((ed) => (
            <div key={ed.degree} className="flex gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/70 dark:text-brand-300">
                <GraduationCap className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-zinc-900 dark:text-white">{ed.degree}</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {ed.institution} · {ed.period}
                </p>
                {ed.honors && <p className="mt-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">{ed.honors}</p>}
              </div>
            </div>
          ))}

          <div className="border-t border-zinc-200 pt-5 dark:border-zinc-800">
            <h3 className="flex items-center gap-2 text-sm font-bold text-zinc-900 dark:text-white">
              <Award className="h-4 w-4 text-amber-500" /> Certifications
            </h3>
            <ul className="mt-3 space-y-2.5">
              {certifications.map((c) => (
                <li key={c.name} className="text-sm">
                  {c.verifyUrl ? (
                    <a
                      href={c.verifyUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-zinc-800 hover:text-brand-600 dark:text-zinc-200 dark:hover:text-brand-400"
                    >
                      {c.name} <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <span className="font-medium text-zinc-800 dark:text-zinc-200">{c.name}</span>
                  )}
                  <span className="block text-xs text-zinc-500 dark:text-zinc-400">
                    {c.issuer} · {c.date}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Reveal>
    </div>
  </Section>
);

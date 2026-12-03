import React from 'react';
import { Workflow, Radio, ShieldCheck, Sparkles } from 'lucide-react';
import { profile, focusAreas, experiences } from '../data/portfolioData';
import type { FocusArea } from '../types';
import { Reveal, Section, SectionHeading } from './ui';

const ICONS: Record<FocusArea['icon'], { icon: React.ElementType; tint: string }> = {
  canvas: { icon: Workflow, tint: 'bg-brand-50 text-brand-600 dark:bg-brand-950/70 dark:text-brand-300' },
  realtime: { icon: Radio, tint: 'bg-sky-50 text-sky-600 dark:bg-sky-950/70 dark:text-sky-300' },
  quality: { icon: ShieldCheck, tint: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-300' },
  ai: { icon: Sparkles, tint: 'bg-violet-50 text-violet-600 dark:bg-violet-950/70 dark:text-violet-300' },
};

export const About: React.FC = () => {
  const facts = [
    { value: profile.yearsOfExperience, label: 'Years of experience' },
    { value: String(experiences.length), label: 'Product teams' },
    { value: '1st', label: 'Class B.Sc. in CS' },
  ];

  return (
    <Section id="about">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading eyebrow="About me" title="Frontend developer who enjoys the hard parts of UI." />
          <Reveal className="space-y-4 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
            {profile.aboutParagraphs.map((p) => (
              <p key={p.slice(0, 20)}>{p}</p>
            ))}
          </Reveal>
          <Reveal delay={0.1} className="mt-10 grid grid-cols-3 gap-3">
            {facts.map((f) => (
              <div
                key={f.label}
                className="rounded-2xl border border-zinc-200 bg-white p-4 text-center dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="text-2xl font-extrabold text-zinc-900 sm:text-3xl dark:text-white">{f.value}</div>
                <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{f.label}</div>
              </div>
            ))}
          </Reveal>
        </div>

        <div className="space-y-4">
          {focusAreas.map((area, i) => {
            const { icon: Icon, tint } = ICONS[area.icon];
            return (
              <Reveal key={area.title} delay={i * 0.08}>
                <article className="spotlight group rounded-3xl border border-zinc-200 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-zinc-300 hover:shadow-xl hover:shadow-zinc-900/5 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700">
                  <div className="flex items-start gap-4">
                    <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${tint}`}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="text-lg font-bold text-zinc-900 dark:text-white">{area.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{area.description}</p>
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {area.tags.map((t) => (
                          <span
                            key={t}
                            className="rounded-md bg-zinc-100 px-2 py-0.5 font-mono text-[11px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </Section>
  );
};

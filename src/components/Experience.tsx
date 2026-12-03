import React from 'react';
import { Download } from 'lucide-react';
import { experiences, resumeUrl } from '../data/portfolioData';
import { Reveal, Section, SectionHeading, buttonStyles } from './ui';
import { trackEvent } from '../utils/analytics';

export const Experience: React.FC = () => (
  <Section id="experience" className="bg-zinc-50/70 dark:bg-zinc-900/20">
    <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
      <SectionHeading
        eyebrow="Experience"
        title="Where I've worked"
        description="Four product teams since 2023, each with a different kind of hard UI problem."
      />
      <Reveal className="mb-12 shrink-0">
        <a
          href={resumeUrl}
          download="Alif_Sakib_Frontend_Developer_CV.pdf"
          onClick={() => trackEvent('resume_download', 'Resume', 'Experience')}
          className={buttonStyles.secondary}
        >
          <Download className="h-4 w-4" /> Download full CV
        </a>
      </Reveal>
    </div>

    <ol className="relative space-y-6 before:absolute before:top-2 before:bottom-2 before:left-[7px] before:w-px before:bg-zinc-200 md:before:left-[calc(12rem+7px)] dark:before:bg-zinc-800">
      {experiences.map((job, i) => (
        <li key={job.id} className="relative grid gap-3 pl-8 md:grid-cols-[12rem_1fr] md:gap-0 md:pl-0">
          {/* Timeline dot */}
          <span
            aria-hidden
            className={`absolute top-2 left-0 h-[15px] w-[15px] rounded-full border-[3px] md:left-48 ${
              i === 0
                ? 'border-brand-200 bg-brand-500 dark:border-brand-900'
                : 'border-white bg-zinc-300 dark:border-zinc-950 dark:bg-zinc-700'
            }`}
          />

          <Reveal className="md:pt-1 md:pr-8 md:text-right">
            <p className="text-sm font-semibold text-zinc-900 dark:text-white">{job.period}</p>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{job.location}</p>
          </Reveal>

          <Reveal delay={0.05} className="md:pl-10">
            <article className="rounded-3xl border border-zinc-200 bg-white p-6 transition duration-300 hover:border-zinc-300 hover:shadow-xl hover:shadow-zinc-900/5 dark:border-zinc-800 dark:bg-zinc-900/60 dark:hover:border-zinc-700">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                  {job.role} <span className="text-zinc-400 dark:text-zinc-500">·</span>{' '}
                  <span className="text-brand-600 dark:text-brand-400">{job.company}</span>
                </h3>
                {i === 0 && (
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                    Current
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{job.summary}</p>

              <ul className="mt-4 space-y-2">
                {job.bullets.map((b) => (
                  <li key={b} className="flex gap-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    <span aria-hidden className="mt-2 h-1 w-1 shrink-0 rounded-full bg-zinc-400 dark:bg-zinc-600" />
                    {b}
                  </li>
                ))}
              </ul>

              <ul className="mt-5 flex flex-wrap gap-1.5">
                {job.tech.map((t) => (
                  <li key={t} className="rounded-md bg-zinc-100 px-2 py-0.5 font-mono text-[11px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                    {t}
                  </li>
                ))}
              </ul>
            </article>
          </Reveal>
        </li>
      ))}
    </ol>
  </Section>
);

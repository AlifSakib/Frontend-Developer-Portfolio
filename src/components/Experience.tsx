import React from 'react';
import { Download } from 'lucide-react';
import { experiences, resumeFileName, resumeUrl } from '../data/portfolioData';
import { Section, SectionHeading, TechLine, buttonStyles } from './ui';
import { trackEvent } from '../utils/analytics';

export const Experience: React.FC = () => (
  <Section id="experience">
    <SectionHeading id="experience" title="Where I've worked" description="Four product teams since 2023, each with a different kind of hard UI problem." />

    <ol className="relative">
      {/* The line fills in as the list scrolls past (CSS scroll-driven animation; a plain line elsewhere) */}
      <span aria-hidden className="absolute inset-y-2 left-[5px] w-0.5 bg-line md:left-[calc(14rem+5px)]">
        <span className="timeline-line absolute inset-0 bg-pen" />
      </span>
      {experiences.map((job) => (
        <li key={job.id} className="relative grid gap-x-12 gap-y-1 pb-14 pl-8 last:pb-0 md:grid-cols-[14rem_1fr] md:gap-x-0 md:pl-0">
          <span aria-hidden className="absolute top-2 left-0 h-3 w-3 rounded-full bg-pen ring-4 ring-page md:left-56" />
          <p className="font-semibold tabular-nums md:pt-0.5">{job.period}</p>
          <div className="max-w-3xl md:pl-12">
            <h3 className="text-2xl font-bold tracking-tight">{job.company}</h3>
            <p className="mt-1 text-muted">
              {job.role}, {job.summary.charAt(0).toLowerCase() + job.summary.slice(1)}
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed marker:text-muted">
              {job.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
            <TechLine items={job.tech} className="mt-4" />
          </div>
        </li>
      ))}
    </ol>

    <a
      href={resumeUrl}
      download={resumeFileName}
      onClick={() => trackEvent('resume_download', 'Resume', 'Experience')}
      className={`${buttonStyles.secondary} mt-14 md:ml-[17rem]`}
    >
      <Download className="h-4 w-4" aria-hidden /> Download full CV
    </a>
  </Section>
);

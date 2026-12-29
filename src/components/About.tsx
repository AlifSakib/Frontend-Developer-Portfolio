import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { certifications, education, focusAreas, profile } from '../data/portfolioData';
import { Section, SectionHeading, TechLine } from './ui';

export const About: React.FC = () => (
  <Section id="about" className="border-t border-line bg-canvas">
    <SectionHeading id="about" title="I enjoy the hard parts of UI" />
    <div className="grid gap-x-16 gap-y-14 lg:grid-cols-[1fr_1.15fr]">
      <div className="space-y-5 text-lg leading-relaxed">
        {profile.aboutParagraphs.map((p) => (
          <p key={p.slice(0, 20)}>{p}</p>
        ))}

        <div className="space-y-6 border-t border-line pt-6 text-base">
          {education.map((ed) => (
            <div key={ed.degree}>
              <h3 className="font-bold">{ed.degree}</h3>
              <p className="text-muted">
                {ed.institution}, {ed.period}
              </p>
              {ed.honors && <p className="text-muted">{ed.honors}</p>}
            </div>
          ))}
          <div>
            <h3 className="font-bold">Certificates</h3>
            <ul className="mt-1 space-y-1">
              {certifications.map((c) => (
                <li key={c.name} className="text-muted">
                  <a
                    href={c.verifyUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-ink underline decoration-line decoration-2 underline-offset-4 hover:text-pen hover:decoration-current"
                  >
                    {c.name} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                  </a>{' '}
                  {c.issuer}, {c.date}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <ul className="divide-y divide-line border-y border-line">
        {focusAreas.map((area) => (
          <li key={area.title} className="py-6">
            <h3 className="text-xl font-bold tracking-tight">{area.title}</h3>
            <p className="mt-2 leading-relaxed">{area.description}</p>
            <TechLine items={area.tags} className="mt-2" />
          </li>
        ))}
      </ul>
    </div>
  </Section>
);

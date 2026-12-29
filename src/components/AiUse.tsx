import React from 'react';
import { aiUse } from '../data/portfolioData';
import { Section, SectionHeading } from './ui';

export const AiUse: React.FC = () => (
  <Section id="ai" className="border-t border-line">
    <SectionHeading id="ai" title="How I use AI" description="I use Claude Code every day, at the office and on my own projects." />
    <ol className="grid gap-x-12 gap-y-8 md:grid-cols-3">
      {aiUse.map((step) => (
        <li key={step.title} className="border-t-2 border-ink pt-5">
          <h3 className="text-xl font-bold tracking-tight">{step.title}</h3>
          <p className="mt-2 leading-relaxed">{step.text}</p>
        </li>
      ))}
    </ol>
  </Section>
);

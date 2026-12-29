import React from 'react';
import { workHighlights } from '../data/portfolioData';
import type { WorkHighlight } from '../types';
import { Section, SectionHeading, TechLine } from './ui';
import { FlowBuilder } from './work/FlowBuilder';
import { DocumentEditor } from './work/DocumentEditor';
import { ParcelTracking } from './work/ParcelTracking';

const DEMOS: Record<WorkHighlight['visual'], React.FC> = {
  flow: FlowBuilder,
  document: DocumentEditor,
  tracking: ParcelTracking,
};

export const WorkHighlights: React.FC = () => (
  <Section id="highlights">
    <SectionHeading
      id="highlights"
      title="What I build day to day"
      description="The real products are private company code, so I rebuilt a small working piece of each one for this page. Go ahead and use them."
    />
    <div className="space-y-20 sm:space-y-28">
      {workHighlights.map((h) => {
        const Demo = DEMOS[h.visual];
        return (
          <article key={h.id} id={h.id} className="grid gap-8 lg:grid-cols-[19rem_1fr] lg:gap-12">
            <div>
              <h3 className="text-2xl font-bold tracking-tight">{h.title}</h3>
              <p className="mt-1 font-medium text-muted">{h.company}</p>
              <p className="mt-4 leading-relaxed">{h.description}</p>
              <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed marker:text-pen">
                {h.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              <TechLine items={h.tags} className="mt-5" />
            </div>
            <div className="min-w-0 self-start overflow-hidden rounded-xl border border-line">
              <Demo />
            </div>
          </article>
        );
      })}
    </div>
  </Section>
);

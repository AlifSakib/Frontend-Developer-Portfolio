import React from 'react';
import { Check } from 'lucide-react';
import { workHighlights } from '../data/portfolioData';
import type { WorkHighlight } from '../types';
import { Reveal, Section, SectionHeading } from './ui';

// Simple illustrations: the real products are private company code, so no screenshots.
const line = 'stroke-zinc-300 dark:stroke-zinc-600';
const card = 'fill-white stroke-zinc-200 dark:fill-zinc-800 dark:stroke-zinc-700';
const text = 'fill-zinc-200 dark:fill-zinc-700';

const FlowVisual = () => (
  <svg viewBox="0 0 320 170" className="h-full w-full" aria-hidden>
    <g fill="none" strokeWidth="2" className={line}>
      <path d="M96 45 C 130 45, 130 85, 160 85" />
      <path d="M96 125 C 130 125, 130 85, 160 85" />
      <path d="M232 85 C 250 85, 250 45, 266 45" className="stroke-brand-400" strokeDasharray="5 4" />
      <path d="M232 85 C 250 85, 250 125, 266 125" />
    </g>
    {[
      { x: 24, y: 27 },
      { x: 24, y: 107 },
      { x: 266, y: 27, w: 40 },
      { x: 266, y: 107, w: 40 },
    ].map(({ x, y, w = 72 }, i) => (
      <g key={i}>
        <rect x={x} y={y} width={w} height="36" rx="9" strokeWidth="1.5" className={card} />
        <rect x={x + 10} y={y + 11} width={w - 20} height="5" rx="2.5" className={text} />
        <rect x={x + 10} y={y + 21} width={(w - 20) * 0.6} height="5" rx="2.5" className={text} />
      </g>
    ))}
    <rect x="160" y="62" width="72" height="46" rx="10" className="fill-brand-500" />
    <rect x="171" y="74" width="40" height="6" rx="3" className="fill-white/90" />
    <rect x="171" y="86" width="50" height="5" rx="2.5" className="fill-white/50" />
    <rect x="171" y="95" width="30" height="5" rx="2.5" className="fill-white/50" />
    <circle cx="160" cy="85" r="4" className="fill-white stroke-brand-500" strokeWidth="2" />
    <circle cx="232" cy="85" r="4" className="fill-white stroke-brand-500" strokeWidth="2" />
  </svg>
);

const DocumentVisual = () => (
  <svg viewBox="0 0 320 170" className="h-full w-full" aria-hidden>
    {[20, 166].map((x, i) => (
      <g key={x}>
        <rect x={x} y="14" width="134" height="142" rx="8" strokeWidth="1.5" className={card} />
        {[34, 46, 58, 82, 94, 106, 118].map((y, j) => (
          <rect key={y} x={x + 14} y={y} width={j % 3 === 2 ? 64 : 104} height="5" rx="2.5" className={text} />
        ))}
        {i === 1 && (
          <>
            <rect x={x + 10} y="42" width="112" height="21" rx="4" className="fill-amber-300/40" />
            <ellipse cx={x + 62} cy="100" rx="52" ry="14" fill="none" strokeWidth="2" className="stroke-rose-400" />
            <path d={`M${x + 112} 128 l 10 14`} strokeWidth="2" strokeLinecap="round" className="stroke-brand-500" />
            <rect x={x + 76} y="132" width="52" height="18" rx="5" className="fill-brand-500" />
            <rect x={x + 83} y="139" width="36" height="4" rx="2" className="fill-white/90" />
          </>
        )}
      </g>
    ))}
    <line x1="160" y1="20" x2="160" y2="150" strokeWidth="2" strokeDasharray="4 4" className={line} />
  </svg>
);

const TrackingVisual = () => (
  <svg viewBox="0 0 320 170" className="h-full w-full" aria-hidden>
    <path
      d="M30 130 C 80 130, 70 60, 130 60 S 190 120, 240 90 S 280 40, 296 40"
      fill="none"
      strokeWidth="3"
      strokeLinecap="round"
      strokeDasharray="2 8"
      className={line}
    />
    <path d="M30 130 C 80 130, 70 60, 130 60 S 190 120, 220 102" fill="none" strokeWidth="3" strokeLinecap="round" className="stroke-brand-500" />
    <circle cx="30" cy="130" r="6" className="fill-brand-500" />
    <circle cx="130" cy="60" r="6" className="fill-brand-500" />
    <circle cx="220" cy="102" r="14" className="fill-sky-400/25 motion-safe:animate-ping" style={{ transformOrigin: '220px 102px' }} />
    <circle cx="220" cy="102" r="8" className="fill-sky-500 stroke-white dark:stroke-zinc-900" strokeWidth="3" />
    <circle cx="296" cy="40" r="6" fill="none" strokeWidth="2" className={line} />
    <rect x="172" y="18" width="96" height="40" rx="9" strokeWidth="1.5" className={card} />
    <circle cx="188" cy="38" r="5" className="fill-emerald-500" />
    <rect x="200" y="30" width="54" height="5" rx="2.5" className={text} />
    <rect x="200" y="41" width="36" height="5" rx="2.5" className={text} />
  </svg>
);

const VISUALS: Record<WorkHighlight['visual'], React.FC> = {
  flow: FlowVisual,
  document: DocumentVisual,
  tracking: TrackingVisual,
};

export const WorkHighlights: React.FC = () => (
  <Section id="highlights" className="bg-zinc-50/70 dark:bg-zinc-900/20">
    <SectionHeading
      eyebrow="At work"
      title="What I build day to day"
      description="Highlights from my full-time roles. The code belongs to those companies, so these are illustrations rather than screenshots."
    />
    <div className="grid gap-6 lg:grid-cols-3">
      {workHighlights.map((h, i) => {
        const Visual = VISUALS[h.visual];
        return (
          <Reveal key={h.id} delay={i * 0.08}>
            <article className="flex h-full flex-col overflow-hidden rounded-3xl border border-zinc-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-zinc-900/5 dark:border-zinc-800 dark:bg-zinc-900/60">
              <div className="aspect-[16/8.5] border-b border-zinc-200 bg-zinc-50 bg-dots p-4 dark:border-zinc-800 dark:bg-zinc-900">
                <Visual />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <p className="text-xs font-semibold text-brand-600 dark:text-brand-400">{h.company}</p>
                <h3 className="mt-1 text-lg font-bold text-zinc-900 dark:text-white">{h.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{h.description}</p>
                <ul className="mt-4 space-y-2">
                  {h.points.map((p) => (
                    <li key={p} className="flex gap-2.5 text-sm text-zinc-700 dark:text-zinc-300">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                      {p}
                    </li>
                  ))}
                </ul>
                <ul className="mt-auto flex flex-wrap gap-1.5 pt-5">
                  {h.tags.map((t) => (
                    <li key={t} className="rounded-md bg-zinc-100 px-2 py-0.5 font-mono text-[11px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          </Reveal>
        );
      })}
    </div>
  </Section>
);

import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { devQuotes } from '../data/portfolioData';
import { stageButton } from './ui';

/** A quote about building software; it changes only when the visitor asks for another. */
export const QuoteBand: React.FC = () => {
  const [index, setIndex] = useState(0);
  const quote = devQuotes[index];

  return (
    <section aria-label="Quotes about software" className="border-t border-line">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-5 py-16 sm:px-8 md:flex-row md:items-end">
        <figure key={index} className="log-in min-h-32 max-w-3xl" aria-live="polite">
          <blockquote className="font-display text-2xl leading-snug font-semibold tracking-tight text-balance sm:text-3xl">“{quote.text}”</blockquote>
          <figcaption className="mt-4 text-muted">{quote.author}</figcaption>
        </figure>
        <button type="button" onClick={() => setIndex((index + 1) % devQuotes.length)} className={`${stageButton} shrink-0`}>
          Another quote <ArrowRight className="h-4 w-4" aria-hidden />
        </button>
      </div>
    </section>
  );
};

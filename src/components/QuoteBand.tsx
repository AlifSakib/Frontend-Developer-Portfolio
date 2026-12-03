import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { devQuotes } from '../data/portfolioData';

const ROTATE_MS = 8000;

/** A slowly rotating quote about software (and life), with manual controls. */
export const QuoteBand: React.FC = () => {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = setTimeout(() => setIndex((i) => (i + 1) % devQuotes.length), ROTATE_MS);
    return () => clearTimeout(id);
  }, [index, paused]);

  const go = (step: number) => setIndex((i) => (i + step + devQuotes.length) % devQuotes.length);
  const quote = devQuotes[index];

  const arrow =
    'grid h-10 w-10 place-items-center rounded-full border border-zinc-200 text-zinc-500 transition hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-white';

  return (
    <section
      aria-label="Quotes about software"
      className="border-y border-zinc-200/70 py-16 sm:py-20 dark:border-zinc-800/70"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="mx-auto flex max-w-4xl flex-col items-center px-5 text-center sm:px-8">
        <Quote className="h-8 w-8 text-brand-500/70" aria-hidden />

        <div className="relative mt-6 grid min-h-[9rem] w-full place-items-center sm:min-h-[7.5rem]" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.figure
              key={index}
              initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -12, filter: 'blur(4px)' }}
              transition={{ duration: 0.45 }}
            >
              <blockquote className="text-xl leading-snug font-semibold tracking-tight text-balance text-zinc-900 sm:text-2xl dark:text-white">
                “{quote.text}”
              </blockquote>
              <figcaption className="mt-4 text-sm font-medium text-zinc-500 dark:text-zinc-400">— {quote.author}</figcaption>
            </motion.figure>
          </AnimatePresence>
        </div>

        <div className="mt-8 flex items-center gap-4">
          <button onClick={() => go(-1)} className={arrow} aria-label="Previous quote">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="flex gap-1.5" aria-hidden>
            {devQuotes.map((q, i) => (
              <span
                key={q.author}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === index ? 'w-6 bg-brand-500' : 'w-1.5 bg-zinc-300 dark:bg-zinc-700'
                }`}
              />
            ))}
          </div>
          <button onClick={() => go(1)} className={arrow} aria-label="Next quote">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
};

import React from 'react';

export const Section: React.FC<{ id: string; children: React.ReactNode; className?: string }> = ({
  id,
  children,
  className = '',
}) => (
  <section id={id} aria-labelledby={`${id}-title`} className={`py-20 sm:py-28 ${className}`}>
    <div className="mx-auto max-w-7xl px-5 sm:px-8">{children}</div>
  </section>
);

export const SectionHeading: React.FC<{ id: string; title: string; description?: string }> = ({ id, title, description }) => (
  <div className="mb-12 max-w-2xl sm:mb-16">
    <h2 id={`${id}-title`} className="text-4xl leading-[1.05] font-bold tracking-[-0.025em] sm:text-5xl">
      {title}
    </h2>
    {description && <p className="mt-4 text-lg leading-relaxed text-muted">{description}</p>}
  </div>
);

/** Technologies as a quiet, readable line rather than a row of badges. */
export const TechLine: React.FC<{ items: string[]; className?: string }> = ({ items, className = '' }) => (
  <p className={`text-sm text-muted ${className}`}>
    <span className="sr-only">Built with </span>
    {items.join(', ')}
  </p>
);

const buttonBase =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 text-[15px] font-semibold transition-colors duration-150';

export const buttonStyles = {
  primary: `${buttonBase} bg-ink text-page hover:bg-pen hover:text-on-pen`,
  secondary: `${buttonBase} border border-line bg-surface text-ink hover:border-ink`,
};

export const linkStyle =
  'font-semibold text-pen underline decoration-pen/35 decoration-2 underline-offset-4 transition-colors hover:text-pen-strong hover:decoration-current';

export const stageButton =
  'inline-flex min-h-9 items-center justify-center gap-1.5 rounded-md border border-line bg-surface px-3 text-sm font-medium text-ink transition-colors hover:border-ink disabled:opacity-45 disabled:hover:border-line';

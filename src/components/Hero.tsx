import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, Check, Copy, Download } from 'lucide-react';
import { profile, resumeFileName, resumeUrl, workHighlights } from '../data/portfolioData';
import { curve, nodeRect, placeNode, useBoardNodes, useElementSize, type Point } from '../lib/board';
import { useCopy } from '../lib/useCopy';
import { trackEvent } from '../utils/analytics';
import { buttonStyles, linkStyle } from './ui';
import portraitSmall from '../../assets/hero/portrait-280.webp';
import portraitLarge from '../../assets/hero/portrait-480.webp';

/** Current time in Dhaka, filled in after mount so the prerendered HTML never shows a stale time. */
function useDhakaTime() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const format = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Dhaka', hour: 'numeric', minute: '2-digit' });
    const tick = () => setTime(format.format(new Date()));
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);
  return time;
}

const OUTPUTS = [
  { id: 'flow', label: 'Flow builders', work: workHighlights[0] },
  { id: 'document', label: 'Document editors', work: workHighlights[1] },
  { id: 'tracking', label: 'Live tracking', work: workHighlights[2] },
] as const;
type NodeId = 'me' | (typeof OUTPUTS)[number]['id'];

const START: Record<NodeId, Point> = {
  me: { x: 0, y: 0.5 },
  flow: { x: 0.93, y: 0.06 },
  document: { x: 1, y: 0.5 },
  tracking: { x: 0.93, y: 0.94 },
};
const OUTPUT_H = 72;
const portraitSize = (w: number) => {
  const width = Math.min(252, w * 0.46);
  return { w: width, h: (width * 7) / 6 };
};
const outputWidth = (w: number) => Math.min(196, w * 0.42);

/** The portrait and the kinds of work it leads to, as a small node graph you can rearrange. */
const HeroBoard: React.FC = () => {
  const boardRef = useRef<HTMLDivElement>(null);
  const size = useElementSize(boardRef);
  const { positions, draggingId, nodeProps } = useBoardNodes<NodeId>(boardRef, START, { touch: false, keyboard: false });

  const edges = size
    ? OUTPUTS.map(({ id }) => {
        const me = nodeRect(positions.me, portraitSize(size.w), size);
        const out = nodeRect(positions[id], { w: outputWidth(size.w), h: OUTPUT_H }, size);
        return { id, d: curve({ x: me.x + me.w, y: me.y + me.h / 2 }, { x: out.x, y: out.y + out.h / 2 }) };
      })
    : [];

  return (
    <div ref={boardRef} data-testid="hero-board" className="relative h-80 select-none sm:h-[26rem] lg:h-[32rem]" style={{ containerType: 'inline-size' }}>
      <svg className="absolute inset-0 h-full w-full" aria-hidden>
        {edges.map((edge, i) => (
          <g key={edge.id}>
            <path d={edge.d} pathLength={1} fill="none" strokeWidth="2" className="edge-draw stroke-pen" />
            <circle r="5" className="edge-pulse fill-marker stroke-ink motion-reduce:hidden" strokeWidth="1.5" style={{ offsetPath: `path("${edge.d}")`, animationDelay: `${1 + i * 0.35}s` }} />
          </g>
        ))}
      </svg>

      <div
        {...nodeProps('me')}
        data-testid="portrait-node"
        style={{
          width: 'min(252px, 46%)',
          aspectRatio: '6 / 7',
          left: `calc((100% - min(252px, 46%)) * ${positions.me.x})`,
          top: `calc((100% - min(252px, 46cqw) * 7 / 6) * ${positions.me.y})`,
        }}
        className={`absolute rounded-xl border-2 bg-surface p-1.5 ${draggingId === 'me' ? 'z-10 cursor-grabbing border-pen shadow-xl' : 'cursor-grab border-line'}`}
      >
        <img
          src={portraitLarge}
          srcSet={`${portraitSmall} 280w, ${portraitLarge} 480w`}
          sizes="(min-width: 640px) 252px, 46vw"
          width={480}
          height={560}
          alt={`Portrait of ${profile.name}`}
          fetchPriority="high"
          className="h-full w-full rounded-lg object-cover"
        />
        <span aria-hidden className="absolute top-1/2 -right-2 h-3.5 w-3.5 -translate-y-1/2 rounded-full border-2 border-surface bg-pen" />
      </div>

      {OUTPUTS.map(({ id, label, work }) => (
        <a
          key={id}
          {...nodeProps(id)}
          href={`#${work.id}`}
          style={placeNode(positions[id], 'min(196px, 42%)', `${OUTPUT_H}px`)}
          className={`absolute flex flex-col justify-center rounded-xl border-2 bg-surface px-3.5 leading-tight transition-colors sm:px-4 ${
            draggingId === id ? 'z-10 cursor-grabbing border-pen shadow-xl' : 'border-line hover:border-pen'
          }`}
        >
          <span aria-hidden className="absolute top-1/2 -left-2 h-3.5 w-3.5 -translate-y-1/2 rounded-full border-2 border-pen bg-surface" />
          <span className="text-[15px] font-semibold sm:text-base">{label}</span>
          <span className="mt-1 truncate text-sm text-muted">{work.tags[id === 'tracking' ? 1 : 0]}</span>
        </a>
      ))}
    </div>
  );
};

export const Hero: React.FC = () => {
  const dhakaTime = useDhakaTime();
  const { copied, copy } = useCopy((email) => (window.location.href = `mailto:${email}`));

  return (
    <section id="home" className="relative isolate border-b border-line bg-canvas pt-16">
      <div aria-hidden className="bg-dots mask-canvas absolute inset-0 -z-10 max-lg:hidden" />
      <div className="mx-auto grid max-w-7xl items-center gap-x-16 gap-y-12 px-5 py-12 sm:px-8 sm:py-16 lg:min-h-[min(46rem,calc(100svh-4rem))] lg:grid-cols-[1.1fr_1fr] lg:py-10">
        <div>
          <p className="text-lg font-medium text-muted">Hi, I'm {profile.name}.</p>
          <h1 className="mt-3 text-[clamp(2.6rem,1.6rem+3.4vw,4.25rem)] leading-[1.06] font-bold tracking-[-0.035em]">
            I build <span className="marker">complex, interactive</span> frontends that feel simple to use.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">{profile.intro}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#highlights" className={buttonStyles.primary}>
              Try my work <ArrowDown className="h-4 w-4" aria-hidden />
            </a>
            <a
              href={resumeUrl}
              download={resumeFileName}
              onClick={() => trackEvent('resume_download', 'Resume', 'Hero')}
              className={buttonStyles.secondary}
            >
              <Download className="h-4 w-4" aria-hidden /> Download CV
            </a>
          </div>

          <div className="mt-8 space-y-2 text-[15px] text-muted">
            {profile.isOpenToWork && <p className="font-semibold text-ok">{profile.statusText}</p>}
            <p>
              {profile.location}
              {dhakaTime && <span className="tabular-nums">, {dhakaTime} here now</span>}
            </p>
            <p className="flex flex-wrap items-center gap-x-5 gap-y-1">
              <button type="button" onClick={() => copy(profile.email)} className={`${linkStyle} inline-flex min-h-9 items-center gap-1.5`}>
                {profile.email}
                {copied ? <Check className="h-4 w-4 text-ok" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
                <span className="sr-only" aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
              </button>
              <a href={profile.githubUrl} target="_blank" rel="noreferrer" className={linkStyle}>GitHub</a>
              <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" className={linkStyle}>LinkedIn</a>
            </p>
          </div>
        </div>

        <HeroBoard />
      </div>
    </section>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import { Columns2, Highlighter, PenLine, Redo2, Square, Undo2 } from 'lucide-react';
import type { Point } from '../../lib/board';
import { smoothPath } from '../../lib/strokes';
import { stageButton } from '../ui';

type Tool = 'highlight' | 'pen' | 'box';

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}
type Mark =
  | { type: 'highlight'; rects: Rect[] }
  | { type: 'pen'; points: Point[] }
  | { type: 'box'; rect: Rect };

const W = 380;
const H = 316;
const LEFT = 26;
const LINE_H = 19;

const LINES: { text: string; y: number }[] = [
  { text: '1. The courier collects parcels from the sender', y: 86 },
  { text: 'before 5 pm on every working day.', y: 105 },
  { text: '2. Parcels inside Dhaka are delivered within 24', y: 138 },
  { text: 'hours. Other districts take up to 72 hours.', y: 157 },
  { text: '3. The sender pays for delivery in advance,', y: 190 },
  { text: 'unless cash on delivery is selected.', y: 209 },
];

const START_MARKS: Mark[] = [
  { type: 'highlight', rects: [{ x: LEFT, y: 143, w: 250, h: LINE_H }] },
  { type: 'box', rect: { x: LEFT - 8, y: 172, w: 268, h: 46 } },
  {
    type: 'pen',
    points: [[232, 276], [240, 258], [246, 252], [246, 268], [242, 280], [252, 266], [262, 262], [262, 274], [272, 262], [280, 262], [280, 274], [292, 264], [304, 268], [322, 262]].map(
      ([x, y]) => ({ x, y })
    ),
  },
];

const TOOLS: { id: Tool; label: string; icon: React.ElementType }[] = [
  { id: 'highlight', label: 'Highlight', icon: Highlighter },
  { id: 'pen', label: 'Pen', icon: PenLine },
  { id: 'box', label: 'Box', icon: Square },
];

const normalise = (a: Point, b: Point): Rect => ({
  x: Math.min(a.x, b.x),
  y: Math.min(a.y, b.y),
  w: Math.abs(a.x - b.x),
  h: Math.abs(a.y - b.y),
});

const Page: React.FC<{ textRefs?: React.RefObject<(SVGTextElement | null)[]> }> = ({ textRefs }) => (
  <>
    <rect width={W} height={H} fill="#fff" />
    <text x={LEFT} y={48} fontSize="19" fontWeight="700" fill="#14171d" className="font-display">
      Delivery agreement
    </text>
    {LINES.map((line, i) => (
      <text
        key={line.y}
        ref={(el) => {
          if (textRefs) textRefs.current[i] = el;
        }}
        x={LEFT}
        y={line.y}
        fontSize="13.5"
        fill="#3a414d"
      >
        {line.text}
      </text>
    ))}
    <line x1={LEFT} x2="150" y1="284" y2="284" stroke="#9aa3b1" />
    <text x={LEFT} y="300" fontSize="11" fill="#535b69">Courier</text>
    <line x1="222" x2="346" y1="284" y2="284" stroke="#9aa3b1" />
    <text x="222" y="300" fontSize="11" fill="#535b69">Sender</text>
  </>
);

const MarkShape: React.FC<{ mark: Mark }> = ({ mark }) => {
  if (mark.type === 'highlight')
    return (
      <g style={{ mixBlendMode: 'multiply' }}>
        {mark.rects.map((r) => (
          <rect key={r.y} x={r.x} y={r.y} width={r.w} height={r.h} rx="2" fill="#ffe04a" />
        ))}
      </g>
    );
  if (mark.type === 'box')
    return <rect x={mark.rect.x} y={mark.rect.y} width={mark.rect.w} height={mark.rect.h} rx="4" fill="none" stroke="#d92d20" strokeWidth="2" />;
  return <path d={smoothPath(mark.points)} fill="none" stroke="#1f45e0" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />;
};

export const DocumentEditor: React.FC = () => {
  const [tool, setTool] = useState<Tool>('highlight');
  const [marks, setMarks] = useState<Mark[]>(START_MARKS);
  const [undone, setUndone] = useState<Mark[]>([]);
  const [draft, setDraft] = useState<Mark | null>(null);
  const [split, setSplit] = useState(false);
  const origin = useRef<Point | null>(null);
  const draftRef = useRef<Mark | null>(null);
  const textRefs = useRef<(SVGTextElement | null)[]>([]);

  // Side by side only helps when there is room for two pages
  useEffect(() => setSplit(window.matchMedia('(min-width: 768px)').matches), []);

  const updateDraft = (mark: Mark | null) => {
    draftRef.current = mark;
    setDraft(mark);
  };

  const toPage = (e: React.PointerEvent<SVGSVGElement>, clientX = e.clientX, clientY = e.clientY): Point => {
    const box = e.currentTarget.getBoundingClientRect();
    return { x: ((clientX - box.left) / box.width) * W, y: ((clientY - box.top) / box.height) * H };
  };

  /** Snaps a drag to the lines of text it covers, the way selecting text works. */
  const highlightBetween = (a: Point, b: Point): Mark => {
    const [start, end] = a.y <= b.y ? [a, b] : [b, a];
    const lineAt = (y: number) => LINES.reduce((best, l, i) => (Math.abs(l.y - 5 - y) < Math.abs(LINES[best].y - 5 - y) ? i : best), 0);
    const first = lineAt(start.y);
    const last = lineAt(end.y);
    const rects: Rect[] = [];
    for (let i = first; i <= last; i++) {
      const right = LEFT + (textRefs.current[i]?.getComputedTextLength() ?? 280) + 2;
      const within = (x: number) => Math.min(right, Math.max(LEFT - 2, x));
      let from = LEFT - 2;
      let to = right;
      if (first === last) [from, to] = [within(Math.min(a.x, b.x)), within(Math.max(a.x, b.x))];
      else if (i === first) from = within(start.x);
      else if (i === last) to = within(end.x);
      if (to - from > 3) rects.push({ x: from, y: LINES[i].y - 14, w: to - from, h: LINE_H });
    }
    return { type: 'highlight', rects };
  };

  const onDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    origin.current = toPage(e);
    if (tool === 'pen') updateDraft({ type: 'pen', points: [origin.current] });
  };
  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const from = origin.current;
    if (!from) return;
    const p = toPage(e);
    if (tool === 'highlight') updateDraft(highlightBetween(from, p));
    else if (tool === 'box') updateDraft({ type: 'box', rect: normalise(from, p) });
    else {
      const samples = e.nativeEvent.getCoalescedEvents?.() ?? [];
      const points = samples.length ? samples.map((s) => toPage(e, s.clientX, s.clientY)) : [p];
      const previous = draftRef.current?.type === 'pen' ? draftRef.current.points : [from];
      updateDraft({ type: 'pen', points: [...previous, ...points] });
    }
  };
  const onUp = () => {
    const mark = draftRef.current;
    origin.current = null;
    updateDraft(null);
    if (!mark) return;
    const empty =
      (mark.type === 'highlight' && mark.rects.length === 0) ||
      (mark.type === 'box' && (mark.rect.w < 6 || mark.rect.h < 6)) ||
      (mark.type === 'pen' && mark.points.length < 2);
    if (empty) return;
    setMarks((all) => [...all, mark]);
    setUndone([]);
  };

  const undo = () => {
    const last = marks[marks.length - 1];
    if (!last) return;
    setMarks(marks.slice(0, -1));
    setUndone([...undone, last]);
  };
  const redo = () => {
    const last = undone[undone.length - 1];
    if (!last) return;
    setUndone(undone.slice(0, -1));
    setMarks([...marks, last]);
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'z') return;
    e.preventDefault();
    if (e.shiftKey) redo();
    else undo();
  };

  const pageClass = 'block w-full rounded-sm shadow-[0_1px_3px_rgb(0_0_0/0.18)]';

  return (
    <div onKeyDown={onKeyDown}>
      <div className="flex flex-wrap items-center gap-1 border-b border-line bg-surface p-3 sm:gap-2" role="toolbar" aria-label="Markup tools">
        {TOOLS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-pressed={tool === id}
            onClick={() => setTool(id)}
            className={`inline-flex min-h-9 items-center gap-1.5 rounded-md px-2 text-sm font-medium transition-colors sm:px-3 ${
              tool === id ? 'bg-ink text-page' : 'text-ink hover:bg-canvas'
            }`}
          >
            <Icon className="h-4 w-4" aria-hidden /> {label}
          </button>
        ))}
        <span className="ml-auto flex gap-2">
          <button type="button" onClick={undo} disabled={!marks.length} aria-label="Undo" className={stageButton}>
            <Undo2 className="h-4 w-4" aria-hidden />
          </button>
          <button type="button" onClick={redo} disabled={!undone.length} aria-label="Redo" className={stageButton}>
            <Redo2 className="h-4 w-4" aria-hidden />
          </button>
          <button
            type="button"
            aria-pressed={split}
            onClick={() => setSplit(!split)}
            className={`${stageButton} max-md:hidden ${split ? 'border-ink' : ''}`}
          >
            <Columns2 className="h-4 w-4" aria-hidden /> Split view
          </button>
        </span>
      </div>

      <div className={`grid gap-4 bg-canvas p-4 sm:p-6 ${split ? 'md:grid-cols-2' : 'mx-auto'}`}>
        {split && (
          <figure className="max-md:hidden">
            <svg viewBox={`0 0 ${W} ${H}`} className={pageClass} role="img" aria-label="Original document page">
              <Page />
            </svg>
            <figcaption className="mt-2 text-sm text-muted">Original</figcaption>
          </figure>
        )}
        <figure className={split ? '' : 'mx-auto w-full max-w-xl'}>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className={`${pageClass} cursor-crosshair touch-none select-none`}
            role="img"
            aria-label={`Document page with ${marks.length} marks. Draw on it with the selected tool.`}
            data-testid="document-page"
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
          >
            <Page textRefs={textRefs} />
            {[...marks, ...(draft ? [draft] : [])].map((mark, i) => (
              <MarkShape key={i} mark={mark} />
            ))}
          </svg>
          <figcaption className="mt-2 text-sm text-muted">Marked up. Drag on the page to add your own.</figcaption>
        </figure>
      </div>
    </div>
  );
};

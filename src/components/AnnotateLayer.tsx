import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { PenLine, Highlighter, Undo2, Trash2, X } from 'lucide-react';
import { trackEvent } from '../utils/analytics';

type Tool = 'pen' | 'highlighter';

interface Stroke {
  tool: Tool;
  color: string;
  points: [number, number][];
}

const PEN_COLORS = ['#6366f1', '#f43f5e', '#10b981'];
const HIGHLIGHT_COLOR = '#facc15';

/** Turns raw pointer samples into a smooth SVG path using midpoint quadratic curves. */
function toPath(points: [number, number][]): string {
  if (points.length === 1) {
    const [x, y] = points[0];
    return `M${x} ${y} l0.01 0`;
  }
  let d = `M${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const [nx, ny] = points[i + 1];
    d += ` Q${x} ${y} ${(x + nx) / 2} ${(y + ny) / 2}`;
  }
  const [lx, ly] = points[points.length - 1];
  return `${d} L${lx} ${ly}`;
}

interface AnnotateLayerProps {
  active: boolean;
  onActiveChange: (active: boolean) => void;
}

/**
 * Lets visitors draw and highlight on top of the portfolio itself — a small nod to the
 * document annotation editors I build. Strokes are stored in page coordinates so they
 * stay attached to the content while scrolling.
 */
export const AnnotateLayer: React.FC<AnnotateLayerProps> = ({ active, onActiveChange }) => {
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [current, setCurrent] = useState<Stroke | null>(null);
  const [tool, setTool] = useState<Tool>('pen');
  const [color, setColor] = useState(PEN_COLORS[0]);
  const [pageHeight, setPageHeight] = useState(0);

  // Size the drawing surface to the full page
  useEffect(() => {
    if (!active && strokes.length === 0) return;
    const measure = () => setPageHeight(document.documentElement.scrollHeight);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    return () => ro.disconnect();
  }, [active, strokes.length]);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onActiveChange(false);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        setStrokes((s) => s.slice(0, -1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, onActiveChange]);

  // The in-progress stroke lives in a ref (updated on every pointer sample) and is mirrored to state for rendering
  const currentRef = useRef<Stroke | null>(null);

  const start = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    currentRef.current = { tool, color: tool === 'highlighter' ? HIGHLIGHT_COLOR : color, points: [[e.pageX, e.pageY]] };
    setCurrent(currentRef.current);
  };

  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    const stroke = currentRef.current;
    if (!stroke) return;
    const samples = e.nativeEvent.getCoalescedEvents?.() ?? [e.nativeEvent];
    currentRef.current = { ...stroke, points: [...stroke.points, ...samples.map((p) => [p.pageX, p.pageY] as [number, number])] };
    setCurrent(currentRef.current);
  };

  const end = () => {
    const stroke = currentRef.current;
    if (!stroke) return;
    currentRef.current = null;
    setCurrent(null);
    setStrokes((all) => [...all, stroke]);
  };

  const strokeProps = (s: Stroke) =>
    s.tool === 'highlighter'
      ? { stroke: s.color, strokeWidth: 18, strokeOpacity: 0.35, strokeLinecap: 'butt' as const }
      : { stroke: s.color, strokeWidth: 3, strokeLinecap: 'round' as const };

  const toolButton = (isActive: boolean) =>
    `grid h-9 w-9 place-items-center rounded-full transition ${
      isActive ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900' : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800'
    }`;

  return (
    <>
      {(active || strokes.length > 0) && (
        <svg
          className={`absolute top-0 left-0 z-30 w-full ${active ? 'cursor-crosshair touch-none' : 'pointer-events-none'}`}
          style={{ height: pageHeight }}
          onPointerDown={active ? start : undefined}
          onPointerMove={active ? move : undefined}
          onPointerUp={end}
          onPointerCancel={end}
          aria-hidden
        >
          {[...strokes, ...(current ? [current] : [])].map((s, i) => (
            <path key={i} d={toPath(s.points)} fill="none" strokeLinejoin="round" {...strokeProps(s)} />
          ))}
        </svg>
      )}

      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-full border border-zinc-200 bg-white/95 p-1.5 shadow-2xl backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/95"
            role="toolbar"
            aria-label="Drawing tools"
          >
            <button className={toolButton(tool === 'pen')} onClick={() => setTool('pen')} aria-label="Pen" aria-pressed={tool === 'pen'}>
              <PenLine className="h-4 w-4" />
            </button>
            <button
              className={toolButton(tool === 'highlighter')}
              onClick={() => setTool('highlighter')}
              aria-label="Highlighter"
              aria-pressed={tool === 'highlighter'}
            >
              <Highlighter className="h-4 w-4" />
            </button>
            <span className="mx-1 h-6 w-px bg-zinc-200 dark:bg-zinc-700" />
            {PEN_COLORS.map((c) => (
              <button
                key={c}
                onClick={() => {
                  setColor(c);
                  setTool('pen');
                }}
                className={`grid h-9 w-9 place-items-center rounded-full ${color === c && tool === 'pen' ? 'ring-2 ring-zinc-300 dark:ring-zinc-600' : ''}`}
                aria-label={`Pen colour ${c}`}
              >
                <span className="h-4 w-4 rounded-full" style={{ background: c }} />
              </button>
            ))}
            <span className="mx-1 h-6 w-px bg-zinc-200 dark:bg-zinc-700" />
            <button className={toolButton(false)} onClick={() => setStrokes((s) => s.slice(0, -1))} aria-label="Undo" disabled={!strokes.length}>
              <Undo2 className="h-4 w-4" />
            </button>
            <button className={toolButton(false)} onClick={() => setStrokes([])} aria-label="Clear drawing" disabled={!strokes.length}>
              <Trash2 className="h-4 w-4" />
            </button>
            <button
              onClick={() => onActiveChange(false)}
              className="ml-1 inline-flex h-9 items-center gap-1.5 rounded-full bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
            >
              <X className="h-4 w-4" /> Done
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!active && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={() => {
              trackEvent('annotate_open', 'Engagement');
              onActiveChange(true);
            }}
            className="group fixed right-5 bottom-5 z-40 flex h-12 items-center gap-2 rounded-full border border-zinc-200 bg-white px-3.5 text-zinc-700 shadow-xl transition hover:-translate-y-0.5 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
            aria-label="Draw on this page"
          >
            <PenLine className="h-5 w-5 text-brand-600 dark:text-brand-400" />
            <span className="max-w-0 overflow-hidden text-sm font-semibold whitespace-nowrap transition-all duration-300 group-hover:max-w-40">
              Draw on this page
            </span>
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
};

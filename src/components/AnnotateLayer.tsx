import React, { useEffect, useRef, useState } from 'react';
import { PenLine, Highlighter, Undo2, Trash2 } from 'lucide-react';
import type { Point } from '../lib/board';
import { smoothPath } from '../lib/strokes';

type Tool = 'pen' | 'highlighter';

interface Stroke {
  tool: Tool;
  color: string;
  points: Point[];
}

const PEN_COLORS = [
  { name: 'Blue', value: '#3d63ff' },
  { name: 'Red', value: '#e5392c' },
  { name: 'Green', value: '#16a366' },
];
const HIGHLIGHT_COLOR = '#ffd91a';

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
  const [color, setColor] = useState(PEN_COLORS[0].value);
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
    currentRef.current = { tool, color: tool === 'highlighter' ? HIGHLIGHT_COLOR : color, points: [{ x: e.pageX, y: e.pageY }] };
    setCurrent(currentRef.current);
  };

  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    const stroke = currentRef.current;
    if (!stroke) return;
    const samples = e.nativeEvent.getCoalescedEvents?.() ?? [e.nativeEvent];
    currentRef.current = { ...stroke, points: [...stroke.points, ...samples.map((p) => ({ x: p.pageX, y: p.pageY }))] };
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
    `grid h-10 w-10 place-items-center rounded-md transition-colors disabled:opacity-40 ${
      isActive ? 'bg-ink text-page' : 'text-ink hover:bg-canvas'
    }`;

  return (
    <>
      {(active || strokes.length > 0) && (
        <svg
          className={`no-print absolute top-0 left-0 z-30 w-full ${active ? 'cursor-crosshair touch-none' : 'pointer-events-none'}`}
          style={{ height: pageHeight }}
          onPointerDown={active ? start : undefined}
          onPointerMove={active ? move : undefined}
          onPointerUp={end}
          onPointerCancel={end}
          data-testid="annotation-layer"
          aria-hidden
        >
          {[...strokes, ...(current ? [current] : [])].map((s, i) => (
            <path key={i} d={smoothPath(s.points)} fill="none" strokeLinejoin="round" {...strokeProps(s)} />
          ))}
        </svg>
      )}

      {active && (
        <div className="no-print pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-3">
          <div
            className="drawer-in pointer-events-auto flex items-center gap-1 rounded-xl border border-line bg-surface p-1.5 shadow-xl"
            role="toolbar"
            aria-label="Drawing tools"
          >
            <button type="button" className={toolButton(tool === 'highlighter')} onClick={() => setTool('highlighter')} aria-label="Highlighter" aria-pressed={tool === 'highlighter'}>
              <Highlighter className="h-4 w-4" />
            </button>
            {PEN_COLORS.map((c) => {
              const selected = tool === 'pen' && color === c.value;
              return (
                <button
                  key={c.value}
                  type="button"
                  className={toolButton(selected)}
                  onClick={() => {
                    setColor(c.value);
                    setTool('pen');
                  }}
                  aria-label={`${c.name} pen`}
                  aria-pressed={selected}
                >
                  <PenLine className="h-4 w-4" style={{ color: c.value }} />
                </button>
              );
            })}
            <span className="mx-1 h-6 w-px bg-line" />
            <button type="button" className={toolButton(false)} onClick={() => setStrokes((s) => s.slice(0, -1))} aria-label="Undo" disabled={!strokes.length}>
              <Undo2 className="h-4 w-4" />
            </button>
            <button type="button" className={toolButton(false)} onClick={() => setStrokes([])} aria-label="Clear drawing" disabled={!strokes.length}>
              <Trash2 className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => onActiveChange(false)} className="ml-1 h-10 rounded-md bg-ink px-4 text-sm font-semibold text-page hover:bg-pen hover:text-on-pen">
              Done
            </button>
          </div>
        </div>
      )}
    </>
  );
};

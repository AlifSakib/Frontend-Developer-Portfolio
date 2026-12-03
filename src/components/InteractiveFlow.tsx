import React, { useRef, useState } from 'react';
import { RotateCcw, MousePointer2 } from 'lucide-react';

interface FlowNode {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  accent?: boolean;
}

interface Edge {
  from: string;
  to: string;
}

const VIEW_W = 320;
const VIEW_H = 170;
const NODE_H = 34;

const INITIAL_NODES: FlowNode[] = [
  { id: 'msg', label: 'New message', x: 10, y: 24, w: 88 },
  { id: 'kw', label: 'Keyword', x: 10, y: 108, w: 88 },
  { id: 'route', label: 'Route', x: 124, y: 66, w: 72, accent: true },
  { id: 'reply', label: 'Auto reply', x: 222, y: 24, w: 88 },
  { id: 'agent', label: 'Assign agent', x: 222, y: 108, w: 88 },
];

const INITIAL_EDGES: Edge[] = [
  { from: 'msg', to: 'route' },
  { from: 'kw', to: 'route' },
  { from: 'route', to: 'reply' },
];

const outPort = (n: FlowNode) => ({ x: n.x + n.w, y: n.y + NODE_H / 2 });
const inPort = (n: FlowNode) => ({ x: n.x, y: n.y + NODE_H / 2 });

function curve(a: { x: number; y: number }, b: { x: number; y: number }) {
  const dx = Math.max(24, Math.abs(b.x - a.x) / 2);
  return `M${a.x} ${a.y} C ${a.x + dx} ${a.y}, ${b.x - dx} ${b.y}, ${b.x} ${b.y}`;
}

/**
 * A tiny node editor in the spirit of the React Flow builders I work on:
 * drag nodes around, and drag from a node's right port to another node's left port to connect them.
 */
export const InteractiveFlow: React.FC = () => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [nodes, setNodes] = useState(INITIAL_NODES);
  const [edges, setEdges] = useState(INITIAL_EDGES);
  const [drag, setDrag] = useState<{ id: string; dx: number; dy: number } | null>(null);
  const [link, setLink] = useState<{ from: string; x: number; y: number } | null>(null);
  const [touched, setTouched] = useState(false);

  const toSvg = (e: React.PointerEvent) => {
    const svg = svgRef.current!;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM()!.inverse());
    return { x: p.x, y: p.y };
  };

  const startDrag = (e: React.PointerEvent, node: FlowNode) => {
    e.stopPropagation();
    svgRef.current?.setPointerCapture(e.pointerId);
    const p = toSvg(e);
    setDrag({ id: node.id, dx: p.x - node.x, dy: p.y - node.y });
    setTouched(true);
  };

  const startLink = (e: React.PointerEvent, node: FlowNode) => {
    e.stopPropagation();
    svgRef.current?.setPointerCapture(e.pointerId);
    setLink({ from: node.id, ...toSvg(e) });
    setTouched(true);
  };

  const onMove = (e: React.PointerEvent) => {
    if (drag) {
      const p = toSvg(e);
      setNodes((all) =>
        all.map((n) =>
          n.id === drag.id
            ? {
                ...n,
                x: Math.min(VIEW_W - n.w - 4, Math.max(4, p.x - drag.dx)),
                y: Math.min(VIEW_H - NODE_H - 4, Math.max(4, p.y - drag.dy)),
              }
            : n
        )
      );
    } else if (link) {
      setLink({ ...link, ...toSvg(e) });
    }
  };

  const onUp = () => {
    if (link) {
      // Connect to whichever node's input port the pointer was released near
      const target = nodes.find((n) => {
        const p = inPort(n);
        const nearPort = Math.hypot(p.x - link.x, p.y - link.y) < 18;
        const insideNode = link.x >= n.x && link.x <= n.x + n.w && link.y >= n.y && link.y <= n.y + NODE_H;
        return n.id !== link.from && (nearPort || insideNode);
      });
      if (target && !edges.some((ed) => ed.from === link.from && ed.to === target.id)) {
        setEdges((all) => [...all, { from: link.from, to: target.id }]);
      }
    }
    setDrag(null);
    setLink(null);
  };

  const reset = () => {
    setNodes(INITIAL_NODES);
    setEdges(INITIAL_EDGES);
  };

  const byId = (id: string) => nodes.find((n) => n.id === id)!;

  return (
    <div className="relative h-full w-full">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        className="h-full w-full touch-none select-none"
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        role="img"
        aria-label="Interactive flow builder demo: drag nodes and connect them"
      >
        <g fill="none" strokeWidth="2">
          {edges.map((ed) => {
            const from = byId(ed.from);
            return (
              <path
                key={`${ed.from}-${ed.to}`}
                d={curve(outPort(from), inPort(byId(ed.to)))}
                className={from.accent ? 'stroke-brand-400' : 'stroke-zinc-300 dark:stroke-zinc-600'}
              />
            );
          })}
          {link && (
            <path d={curve(outPort(byId(link.from)), link)} strokeDasharray="5 4" className="stroke-brand-500" />
          )}
        </g>

        {nodes.map((n) => {
          const out = outPort(n);
          const inp = inPort(n);
          return (
            <g key={n.id}>
              <rect
                x={n.x}
                y={n.y}
                width={n.w}
                height={NODE_H}
                rx="9"
                strokeWidth="1.5"
                onPointerDown={(e) => startDrag(e, n)}
                style={{ filter: 'drop-shadow(0 1px 2px rgb(0 0 0 / 0.08))' }}
                className={`${drag?.id === n.id ? 'cursor-grabbing' : 'cursor-grab'} ${
                  n.accent
                    ? 'fill-brand-500 stroke-brand-500'
                    : 'fill-white stroke-zinc-300 dark:fill-zinc-800 dark:stroke-zinc-600'
                }`}
              />
              <text
                x={n.x + n.w / 2}
                y={n.y + NODE_H / 2 + 3.5}
                textAnchor="middle"
                className={`pointer-events-none text-[10px] font-semibold ${n.accent ? 'fill-white' : 'fill-zinc-600 dark:fill-zinc-300'}`}
              >
                {n.label}
              </text>
              <circle cx={inp.x} cy={inp.y} r="4" className="fill-white stroke-zinc-400 dark:fill-zinc-900" strokeWidth="1.5" />
              <circle
                cx={out.x}
                cy={out.y}
                r="5"
                strokeWidth="1.5"
                onPointerDown={(e) => startLink(e, n)}
                className="cursor-crosshair fill-white stroke-brand-500 transition-[r] hover:fill-brand-100 dark:fill-zinc-900"
              />
            </g>
          );
        })}
      </svg>

      <div className="pointer-events-none absolute inset-x-0 -bottom-1 flex items-center justify-between">
        <span
          className={`inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-medium text-zinc-500 shadow-sm transition-opacity duration-500 dark:bg-zinc-800/90 dark:text-zinc-400 ${
            touched ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <MousePointer2 className="h-3 w-3" /> Drag nodes · connect the dots
        </span>
        <button
          onClick={reset}
          className="pointer-events-auto inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-medium text-zinc-500 shadow-sm hover:text-zinc-900 dark:bg-zinc-800/90 dark:text-zinc-400 dark:hover:text-white"
          aria-label="Reset flow"
        >
          <RotateCcw className="h-3 w-3" /> Reset
        </button>
      </div>
    </div>
  );
};

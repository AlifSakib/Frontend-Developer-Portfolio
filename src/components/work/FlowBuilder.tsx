import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Send } from 'lucide-react';
import { curve, nodeRect, placeNode, useBoardNodes, useElementSize, type Point } from '../../lib/board';
import { stageButton } from '../ui';

type NodeId = 'trigger' | 'check' | 'reply' | 'agent';
type PortId = 'trigger' | 'check:yes' | 'check:no';
type Edges = Partial<Record<PortId, NodeId>>;

interface ChatLine {
  id: number;
  from: 'customer' | 'bot' | 'system';
  text: string;
}

const LABELS: Record<NodeId, string> = {
  trigger: 'New message',
  check: 'Has word',
  reply: 'Auto reply',
  agent: 'Assign agent',
};
const PORTS: Record<PortId, { node: NodeId; y: number; name: string }> = {
  trigger: { node: 'trigger', y: 0.5, name: 'New message' },
  'check:yes': { node: 'check', y: 0.3, name: 'Has word, yes' },
  'check:no': { node: 'check', y: 0.74, name: 'Has word, no' },
};
const PORT_IDS = Object.keys(PORTS) as PortId[];
const NODE_IDS = Object.keys(LABELS) as NodeId[];

const START_POSITIONS: Record<NodeId, Point> = {
  trigger: { x: 0.02, y: 0.46 },
  check: { x: 0.5, y: 0.46 },
  reply: { x: 0.98, y: 0.14 },
  agent: { x: 0.98, y: 0.82 },
};
// "No" starts unconnected on purpose: wiring it up is the first thing to try
const START_EDGES: Edges = { trigger: 'check', 'check:yes': 'reply' };

const STEP_MS = 650;
const nodeHeight = (id: NodeId) => (id === 'check' ? 88 : 52);
const nodeWidth = (boardW: number) => Math.min(144, boardW * 0.29);
const NODE_WIDTH_CSS = 'min(144px, 29%)';

/** Walks the graph exactly as drawn and returns the edges travelled plus where it ended. */
function walk(edges: Edges, matches: boolean) {
  const path: PortId[] = [];
  let port: PortId | null = 'trigger';
  while (port) {
    const target: NodeId | undefined = edges[port];
    if (!target) return { path, end: null, stuckAt: port };
    path.push(port);
    if (target !== 'check') return { path, end: target, stuckAt: null };
    port = matches ? 'check:yes' : 'check:no';
  }
  return { path, end: null, stuckAt: null };
}

export const FlowBuilder: React.FC = () => {
  const boardRef = useRef<HTMLDivElement>(null);
  const size = useElementSize(boardRef);
  const { positions, setPositions, draggingId, nodeProps } = useBoardNodes<NodeId>(boardRef, START_POSITIONS);
  const [edges, setEdges] = useState<Edges>(START_EDGES);
  const [keyword, setKeyword] = useState('parcel');
  const [message, setMessage] = useState('Where is my parcel?');
  const [chat, setChat] = useState<ChatLine[]>([]);
  const [activeEdge, setActiveEdge] = useState<PortId | null>(null);
  const [link, setLink] = useState<{ port: PortId; to: Point | null } | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const nextId = useRef(0);
  const running = activeEdge !== null;

  const stop = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setActiveEdge(null);
  };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const say = (from: ChatLine['from'], text: string) =>
    setChat((lines) => [...lines.slice(-5), { id: nextId.current++, from, text }]);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const text = message.trim();
    if (!text || running) return;
    say('customer', text);

    const word = keyword.trim().toLowerCase();
    const result = walk(edges, word !== '' && text.toLowerCase().includes(word));
    result.path.forEach((port, i) => {
      timers.current.push(setTimeout(() => setActiveEdge(port), i * STEP_MS));
    });
    timers.current.push(
      setTimeout(() => {
        stop();
        if (result.end === 'reply') say('bot', 'Your parcel is on its way and should reach you tomorrow.');
        else if (result.end === 'agent') say('system', 'Assigned to an agent, who will reply in person.');
        else if (result.stuckAt === 'check:no')
          say('system', 'The flow stopped: nothing is connected to “No”. Drag from it to Assign agent.');
        else say('system', 'The flow stopped: a step has nothing connected to it.');
      }, result.path.length * STEP_MS)
    );
  };

  // ---- Geometry -------------------------------------------------------------
  const rect = (id: NodeId) =>
    nodeRect(positions[id], { w: nodeWidth(size!.w), h: nodeHeight(id) }, size!);
  const outPoint = (port: PortId): Point => {
    const r = rect(PORTS[port].node);
    return { x: r.x + r.w, y: r.y + r.h * PORTS[port].y };
  };
  const inPoint = (id: NodeId): Point => {
    const r = rect(id);
    return { x: r.x, y: r.y + r.h / 2 };
  };
  const toBoard = (e: React.PointerEvent): Point => {
    const b = boardRef.current!.getBoundingClientRect();
    return { x: e.clientX - b.left - boardRef.current!.clientLeft, y: e.clientY - b.top - boardRef.current!.clientTop };
  };

  // ---- Connecting -----------------------------------------------------------
  const canConnect = (port: PortId, target: NodeId) => target !== 'trigger' && target !== PORTS[port].node;
  const connect = (port: PortId, target: NodeId) => {
    if (canConnect(port, target)) setEdges((all) => ({ ...all, [port]: target }));
    setLink(null);
  };
  const disconnect = (port: PortId) => setEdges(({ [port]: _removed, ...rest }) => rest);

  const onLinkEnd = (e: React.PointerEvent) => {
    if (!link?.to || !size) return;
    const p = toBoard(e);
    const target = NODE_IDS.find((id) => {
      const r = rect(id);
      return canConnect(link.port, id) && p.x > r.x - 20 && p.x < r.x + r.w && p.y > r.y - 8 && p.y < r.y + r.h + 8;
    });
    if (target) connect(link.port, target);
    // Released on the port itself: stay armed, so a second click on a node finishes the connection
    else if (Math.hypot(p.x - outPoint(link.port).x, p.y - outPoint(link.port).y) < 14) setLink({ port: link.port, to: null });
    else setLink(null);
  };

  const reset = () => {
    stop();
    setPositions(START_POSITIONS);
    setEdges(START_EDGES);
    setKeyword('parcel');
    setMessage('Where is my parcel?');
    setChat([]);
    setLink(null);
  };

  return (
    <div className="grid h-full md:grid-cols-[1fr_17rem]">
      <div
        ref={boardRef}
        className="bg-dots relative h-80 overflow-hidden bg-canvas select-none sm:h-[27rem]"
        role="group"
        aria-label="Flow canvas. Focus a node and use the arrow keys to move it."
        onKeyDown={(e) => e.key === 'Escape' && setLink(null)}
      >
        {size && (
          <svg className="absolute inset-0 h-full w-full" aria-hidden>
            {PORT_IDS.map((port) => {
              const target = edges[port];
              if (!target) return null;
              const d = curve(outPoint(port), inPoint(target));
              const active = activeEdge === port;
              return (
                <g key={port} className="group/edge">
                  <path d={d} fill="none" strokeWidth={active ? 3 : 2} className={active ? 'stroke-pen' : 'stroke-muted/60 group-hover/edge:stroke-markup'} />
                  <path d={d} fill="none" strokeWidth="16" stroke="transparent" className="cursor-pointer" onClick={() => disconnect(port)}>
                    <title>Click to remove this connection</title>
                  </path>
                  {active && (
                    <circle r="6" className="edge-token fill-marker stroke-ink" strokeWidth="1.5" style={{ offsetPath: `path("${d}")` }} />
                  )}
                </g>
              );
            })}
            {link?.to && (
              <path d={curve(outPoint(link.port), link.to)} fill="none" strokeWidth="2" strokeDasharray="5 4" className="stroke-pen" />
            )}
          </svg>
        )}

        {NODE_IDS.map((id) => {
          const linkable = link !== null && canConnect(link.port, id);
          return (
            <div
              key={id}
              {...nodeProps(id)}
              tabIndex={0}
              role="group"
              aria-label={`${LABELS[id]} node`}
              style={placeNode(positions[id], NODE_WIDTH_CSS, `${nodeHeight(id)}px`)}
              className={`absolute flex touch-none flex-col justify-center rounded-lg border-2 bg-surface px-3 text-sm font-semibold sm:px-4 ${
                draggingId === id ? 'z-10 cursor-grabbing border-pen shadow-lg' : 'cursor-grab'
              } ${linkable ? 'border-pen' : 'border-line'}`}
            >
              {id !== 'trigger' && (
                <button
                  type="button"
                  tabIndex={link ? 0 : -1}
                  aria-label={`Connect to ${LABELS[id]}`}
                  onClick={() => link && connect(link.port, id)}
                  className="absolute top-1/2 -left-3 grid h-6 w-6 -translate-y-1/2 place-items-center"
                >
                  <span className={`h-3 w-3 rounded-full border-2 bg-surface ${linkable ? 'border-pen' : 'border-muted'}`} />
                </button>
              )}
              <span className="leading-tight">
                {id === 'check' ? (
                  <>
                    Has<span className="max-sm:hidden"> word</span>
                  </>
                ) : (
                  LABELS[id]
                )}
              </span>
              {id === 'check' && (
                <input
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  aria-label="Keyword the message must contain"
                  className="mt-1.5 w-[calc(100%-1.25rem)] rounded border border-line bg-page px-1.5 py-0.5 text-sm font-medium"
                />
              )}
              {PORT_IDS.filter((p) => PORTS[p].node === id).map((port) => (
                <React.Fragment key={port}>
                  {port !== 'trigger' && (
                    <span
                      className="pointer-events-none absolute right-2.5 -translate-y-1/2 text-xs text-muted"
                      style={{ top: `${PORTS[port].y * 100}%` }}
                    >
                      {port === 'check:yes' ? 'Yes' : 'No'}
                    </span>
                  )}
                  <button
                    type="button"
                    aria-label={`${PORTS[port].name} output, ${edges[port] ? `connected to ${LABELS[edges[port]]}. Delete to disconnect` : 'not connected'}. Press Enter, then choose a node to connect`}
                    aria-pressed={link?.port === port}
                    onPointerDown={(e) => {
                      if (e.button !== 0) return;
                      e.stopPropagation();
                      e.currentTarget.setPointerCapture(e.pointerId);
                      setLink({ port, to: toBoard(e) });
                    }}
                    onPointerMove={(e) => link?.to && setLink({ port, to: toBoard(e) })}
                    onPointerUp={onLinkEnd}
                    onPointerCancel={() => setLink(null)}
                    onClick={(e) => e.detail === 0 && setLink(link?.port === port ? null : { port, to: null })}
                    onKeyDown={(e) => (e.key === 'Delete' || e.key === 'Backspace') && disconnect(port)}
                    style={{ top: `${PORTS[port].y * 100}%` }}
                    className="absolute -right-3.5 grid h-7 w-7 -translate-y-1/2 cursor-crosshair touch-none place-items-center"
                  >
                    <span
                      className={`h-3.5 w-3.5 rounded-full border-2 border-pen ${
                        edges[port] ? 'bg-pen' : link?.port === port ? 'bg-marker' : 'bg-surface'
                      }`}
                    />
                  </button>
                </React.Fragment>
              ))}
            </div>
          );
        })}
      </div>

      {/* Test chat */}
      <div className="flex flex-col border-t border-line bg-surface md:border-t-0 md:border-l">
        <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
          <p className="text-sm font-semibold">Test the flow</p>
          <button type="button" onClick={reset} className="-mr-1.5 inline-flex min-h-8 items-center gap-1.5 rounded-md px-1.5 text-sm text-muted hover:text-ink">
            <RotateCcw className="h-3.5 w-3.5" aria-hidden /> Reset
          </button>
        </div>
        <div className="flex min-h-36 flex-1 flex-col justify-end gap-2 overflow-hidden p-4 text-sm" role="log" aria-label="Test conversation">
          {chat.length === 0 && (
            <p className="text-muted">Send a message and watch it move through the flow. Then try one without the word “{keyword || '…'}”.</p>
          )}
          {chat.map((line) => (
            <p
              key={line.id}
              className={`log-in max-w-[92%] leading-snug ${
                line.from === 'customer'
                  ? 'self-end rounded-lg rounded-br-sm bg-pen px-3 py-2 text-on-pen'
                  : line.from === 'bot'
                    ? 'self-start rounded-lg rounded-bl-sm bg-canvas px-3 py-2'
                    : 'text-muted'
              }`}
            >
              {line.text}
            </p>
          ))}
        </div>
        <form onSubmit={send} className="flex gap-2 border-t border-line p-3">
          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            aria-label="Test message"
            className="min-w-0 flex-1 rounded-md border border-line bg-page px-3 py-2 text-base sm:text-sm"
          />
          <button type="submit" disabled={running || !message.trim()} className={stageButton} aria-label="Send test message">
            <Send className="h-4 w-4" aria-hidden />
          </button>
        </form>
      </div>
    </div>
  );
};

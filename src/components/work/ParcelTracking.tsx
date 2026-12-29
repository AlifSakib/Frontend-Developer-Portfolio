import React, { useEffect, useRef, useState } from 'react';
import { PackagePlus, Pause, Play } from 'lucide-react';
import type { Point } from '../../lib/board';
import { stageButton } from '../ui';

/** Hub positions projected from their real longitude and latitude. */
const project = (lon: number, lat: number): Point => ({ x: (lon - 88.6) * 82, y: (26.15 - lat) * 90 });
const HUBS = {
  dhaka: { name: 'Dhaka', ...project(90.41, 23.81) },
  cumilla: { name: 'Cumilla', ...project(91.18, 23.46) },
  chattogram: { name: 'Chattogram', ...project(91.78, 22.36) },
  sylhet: { name: 'Sylhet', ...project(91.87, 24.9) },
  bogura: { name: 'Bogura', ...project(89.37, 24.85) },
  rangpur: { name: 'Rangpur', ...project(89.25, 25.75) },
  khulna: { name: 'Khulna', ...project(89.55, 22.82) },
};
type HubId = keyof typeof HUBS;

const ROUTES: HubId[][] = [
  ['dhaka', 'cumilla', 'chattogram'],
  ['dhaka', 'bogura', 'rangpur'],
  ['dhaka', 'sylhet'],
  ['khulna', 'dhaka', 'sylhet'],
  ['dhaka', 'khulna'],
  ['chattogram', 'cumilla', 'dhaka'],
];
const ROADS: [HubId, HubId][] = [
  ['dhaka', 'cumilla'],
  ['cumilla', 'chattogram'],
  ['dhaka', 'sylhet'],
  ['dhaka', 'bogura'],
  ['bogura', 'rangpur'],
  ['dhaka', 'khulna'],
];

interface Parcel {
  id: number;
  route: HubId[];
  /** Quarter-steps travelled; every fourth step is an arrival at a hub. */
  step: number;
}

const lastStep = (p: Parcel) => (p.route.length - 1) * 4;
const START: Parcel[] = [
  { id: 1041, route: ROUTES[0], step: 5 },
  { id: 1042, route: ROUTES[1], step: 2 },
  { id: 1043, route: ROUTES[2], step: 1 },
  { id: 1044, route: ROUTES[3], step: 3 },
];
const TICK_MS = 1100;
const BULK = 6;
const MAX_PARCELS = 24;

function status(p: Parcel): { text: string; delivered: boolean } {
  const leg = Math.floor(p.step / 4);
  if (p.step >= lastStep(p)) return { text: `Delivered in ${HUBS[p.route[p.route.length - 1]].name}`, delivered: true };
  if (p.step === 0) return { text: `Booked in ${HUBS[p.route[0]].name}`, delivered: false };
  if (p.step % 4 === 0) return { text: `Arrived at ${HUBS[p.route[leg]].name} hub`, delivered: false };
  return { text: `On the way to ${HUBS[p.route[leg + 1]].name}`, delivered: false };
}

function position(p: Parcel): Point {
  const leg = Math.min(Math.floor(p.step / 4), p.route.length - 2);
  const t = p.step / 4 - leg;
  const a = HUBS[p.route[leg]];
  const b = HUBS[p.route[leg + 1]];
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

/** Moves one parcel forward; once everything has arrived, the round starts again. */
function advance(parcels: Parcel[], tick: number): Parcel[] {
  const moving = parcels.filter((p) => p.step < lastStep(p));
  if (moving.length === 0) return parcels.map((p) => ({ ...p, step: 0 }));
  // Larger loads move several parcels per tick, so the board stays lively
  const ids = new Set(Array.from({ length: Math.ceil(moving.length / 5) }, (_, i) => moving[(tick + i * 5) % moving.length].id));
  return parcels.map((p) => (ids.has(p.id) ? { ...p, step: p.step + 1 } : p));
}

export const ParcelTracking: React.FC = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [parcels, setParcels] = useState(START);
  const [selectedId, setSelectedId] = useState(START[0].id);
  const [playing, setPlaying] = useState(true);
  const [inView, setInView] = useState(false);
  const tick = useRef(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(false);
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.2 });
    observer.observe(rootRef.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !inView) return;
    const id = setInterval(() => {
      const n = tick.current++;
      setParcels((all) => advance(all, n));
    }, TICK_MS);
    return () => clearInterval(id);
  }, [playing, inView]);

  const addBulk = () =>
    setParcels((all) => [
      ...all,
      ...Array.from({ length: Math.min(BULK, MAX_PARCELS - all.length) }, (_, i) => ({
        id: all[all.length - 1].id + 1 + i,
        route: ROUTES[(all.length + i) % ROUTES.length],
        step: 0,
      })),
    ]);

  const selected = parcels.find((p) => p.id === selectedId) ?? parcels[0];
  const onRoute = (a: HubId, b: HubId) =>
    selected.route.some((hub, i) => {
      const next = selected.route[i + 1];
      return (hub === a && next === b) || (hub === b && next === a);
    });

  return (
    <div ref={rootRef}>
      <div className="flex flex-wrap items-center gap-2 border-b border-line bg-surface p-3">
        <button type="button" onClick={() => setPlaying(!playing)} className={stageButton}>
          {playing ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
          {playing ? 'Pause updates' : 'Resume updates'}
        </button>
        <button type="button" onClick={addBulk} disabled={parcels.length >= MAX_PARCELS} className={stageButton}>
          <PackagePlus className="h-4 w-4" aria-hidden /> Bulk add {BULK}
        </button>
        <p className="text-sm text-muted sm:ml-auto">Simulated updates, made-up parcels</p>
      </div>

      <div className="grid sm:grid-cols-[1fr_17rem]">
        <div className="bg-dots bg-canvas p-4">
          <svg viewBox="-8 6 330 352" className="mx-auto h-72 w-full sm:h-96" role="img" aria-label={`Route map of Bangladesh. Parcel ${selected.id}: ${status(selected).text}`}>
            {ROADS.map(([a, b]) => (
              <line
                key={a + b}
                x1={HUBS[a].x}
                y1={HUBS[a].y}
                x2={HUBS[b].x}
                y2={HUBS[b].y}
                strokeWidth={onRoute(a, b) ? 4 : 2}
                strokeLinecap="round"
                className={onRoute(a, b) ? 'stroke-pen' : 'stroke-muted/45'}
              />
            ))}
            {Object.entries(HUBS).map(([id, hub]) => (
              <g key={id}>
                <circle cx={hub.x} cy={hub.y} r="6" strokeWidth="2.5" className="fill-surface stroke-ink" />
                <text x={hub.x + (hub.x > 220 ? -12 : 12)} y={hub.y + (hub.x > 220 ? -10 : 5)} textAnchor={hub.x > 220 ? 'end' : 'start'} fontSize="14" fontWeight="600" className="fill-ink">
                  {hub.name}
                </text>
              </g>
            ))}
            {[...parcels.filter((p) => p.id !== selected.id), selected].map((p) => {
              const at = position(p);
              const isSelected = p.id === selected.id;
              return (
                <circle
                  key={p.id}
                  r={isSelected ? 8 : 5}
                  strokeWidth="2"
                  className={`stroke-ink transition-transform duration-700 ease-in-out ${isSelected ? 'fill-marker' : 'fill-muted'}`}
                  style={{ transform: `translate(${at.x}px, ${at.y}px)` }}
                />
              );
            })}
          </svg>
        </div>

        <ul className="max-h-60 overflow-y-auto overscroll-contain border-t border-line bg-surface sm:max-h-[26rem] sm:border-t-0 sm:border-l" aria-label="Parcels">
          {parcels.map((p) => {
            const s = status(p);
            const active = p.id === selected.id;
            return (
              <li key={p.id} className="border-b border-line">
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedId(p.id)}
                  className={`w-full px-4 py-3 text-left focus-visible:-outline-offset-2 ${active ? 'bg-canvas' : 'hover:bg-canvas/60'}`}
                >
                  <span className="flex items-baseline justify-between gap-2 text-sm">
                    <span className="font-semibold tabular-nums">#{p.id}</span>
                    <span className={s.delivered ? 'text-ok' : 'text-muted'}>{s.text}</span>
                  </span>
                  <span className="mt-2 block h-1 overflow-hidden rounded-full bg-line" aria-hidden>
                    <span
                      className={`block h-full origin-left transition-transform duration-700 ${s.delivered ? 'bg-ok' : 'bg-pen'}`}
                      style={{ transform: `scaleX(${p.step / lastStep(p)})` }}
                    />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

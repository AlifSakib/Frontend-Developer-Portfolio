import React, { useMemo, useState } from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';

type Range = '7d' | '30d' | '90d';
const RANGES: { id: Range; label: string; days: number; bucket: number; unit: string }[] = [
  { id: '7d', label: '7 days', days: 7, bucket: 1, unit: 'Day' },
  { id: '30d', label: '30 days', days: 30, bucket: 3, unit: 'Days' },
  { id: '90d', label: '90 days', days: 90, bucket: 7, unit: 'Week' },
];

interface Day {
  revenue: number;
  users: number;
  orders: number;
}

/** 180 days of repeatable sample data, so every range can be compared with the one before it. */
const DAYS: Day[] = Array.from({ length: 180 }, (_, i) => {
  const season = 1 + 0.16 * Math.sin(i / 11) + (i % 7 > 4 ? -0.2 : 0.06);
  const noise = 1 + 0.12 * Math.sin(i * 12.9898);
  const users = Math.round((420 + i * 2.1) * season * noise);
  const orders = Math.round(users * (0.034 + 0.005 * Math.sin(i / 17)));
  return { users, orders, revenue: orders * Math.round(118 + 14 * Math.sin(i / 5)) };
});

const total = (days: Day[], key: keyof Day) => days.reduce((sum, d) => sum + d[key], 0);
const money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;

export const AnalyticsDemo: React.FC = () => {
  const [rangeId, setRangeId] = useState<Range>('30d');
  const [hovered, setHovered] = useState<number | null>(null);
  const range = RANGES.find((r) => r.id === rangeId)!;

  const { metrics, bars, max } = useMemo(() => {
    const now = DAYS.slice(-range.days);
    const before = DAYS.slice(-range.days * 2, -range.days);
    const change = (a: number, b: number) => ((a - b) / b) * 100;
    const conversion = (d: Day[]) => (total(d, 'orders') / total(d, 'users')) * 100;
    const bars: number[] = [];
    // Bucket from the newest day backwards so the last bar is always complete
    for (let end = now.length; end - range.bucket >= 0; end -= range.bucket) {
      bars.unshift(total(now.slice(end - range.bucket, end), 'revenue'));
    }
    return {
      bars,
      max: Math.max(...bars),
      metrics: [
        { label: 'Revenue', value: money(total(now, 'revenue')), change: change(total(now, 'revenue'), total(before, 'revenue')) },
        { label: 'Visitors', value: total(now, 'users').toLocaleString('en-US'), change: change(total(now, 'users'), total(before, 'users')) },
        { label: 'Orders', value: total(now, 'orders').toLocaleString('en-US'), change: change(total(now, 'orders'), total(before, 'orders')) },
        { label: 'Conversion', value: `${conversion(now).toFixed(2)}%`, change: change(conversion(now), conversion(before)) },
      ],
    };
  }, [range]);

  const shown = hovered ?? bars.length - 1;

  return (
    <div className="rounded-xl border border-line p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-xl font-bold">Store overview</h3>
        <div className="flex gap-1" role="group" aria-label="Time range">
          {RANGES.map((r) => (
            <button
              key={r.id}
              type="button"
              aria-pressed={r.id === rangeId}
              onClick={() => {
                setRangeId(r.id);
                setHovered(null);
              }}
              className={`min-h-9 rounded-md px-3 text-sm font-medium ${r.id === rangeId ? 'bg-ink text-page' : 'text-muted hover:bg-canvas hover:text-ink'}`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
        {metrics.map((m) => {
          const up = m.change >= 0;
          const Arrow = up ? ArrowUpRight : ArrowDownRight;
          return (
            <div key={m.label}>
              <dt className="text-sm text-muted">{m.label}</dt>
              <dd className="mt-0.5 text-2xl font-bold tabular-nums">{m.value}</dd>
              <dd className={`mt-0.5 flex items-center gap-1 text-sm font-medium ${up ? 'text-ok' : 'text-markup'}`}>
                <Arrow className="h-3.5 w-3.5" aria-hidden />
                {Math.abs(m.change).toFixed(1)}% <span className="sr-only">{up ? 'up' : 'down'} on the previous period</span>
              </dd>
            </div>
          );
        })}
      </dl>

      <div className="mt-8 flex items-baseline justify-between gap-4 text-sm">
        <p className="font-semibold">Revenue</p>
        <p className="text-muted tabular-nums" aria-live="polite">
          {range.unit} {range.bucket === 3 ? `${shown * 3 + 1}–${shown * 3 + 3}` : shown + 1}: <span className="font-semibold text-ink">{money(bars[shown])}</span>
        </p>
      </div>
      <div className="mt-3 flex h-48 items-end border-b border-line" onPointerLeave={() => setHovered(null)}>
        {bars.map((value, i) => (
          <button
            key={i}
            type="button"
            aria-label={`${range.unit} ${i + 1}: ${money(value)}`}
            onPointerEnter={() => setHovered(i)}
            onFocus={() => setHovered(i)}
            onClick={() => setHovered(i)}
            className="flex h-full flex-1 items-end px-px sm:px-1"
          >
            <span className={`block w-full rounded-t-sm transition-[height] duration-300 ${i === shown ? 'bg-pen' : 'bg-pen/40'}`} style={{ height: `${(value / max) * 100}%` }} />
          </button>
        ))}
      </div>
    </div>
  );
};

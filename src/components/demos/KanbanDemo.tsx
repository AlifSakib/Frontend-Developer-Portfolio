import React, { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, GripVertical } from 'lucide-react';
import { stageButton } from '../ui';

type Column = 'backlog' | 'doing' | 'done';
interface Task {
  id: number;
  title: string;
  column: Column;
}

const COLUMNS: { id: Column; label: string }[] = [
  { id: 'backlog', label: 'Backlog' },
  { id: 'doing', label: 'In progress' },
  { id: 'done', label: 'Done' },
];

const START: Task[] = [
  { id: 1, title: 'Write Playwright tests for sign-in', column: 'backlog' },
  { id: 2, title: 'Empty state for the reports page', column: 'backlog' },
  { id: 3, title: 'Keyboard support in the date picker', column: 'doing' },
  { id: 4, title: 'Speed up the first page load', column: 'doing' },
  { id: 5, title: 'Dark theme', column: 'done' },
];

/** Moves a task to a column, before the given task (or to the end). */
function place(tasks: Task[], id: number, column: Column, beforeId: number | null): Task[] {
  if (id === beforeId) return tasks;
  const task = { ...tasks.find((t) => t.id === id)!, column };
  const rest = tasks.filter((t) => t.id !== id);
  const at = beforeId === null ? rest.length : rest.findIndex((t) => t.id === beforeId);
  return [...rest.slice(0, at), task, ...rest.slice(at)];
}

interface Drag {
  id: number;
  dx: number;
  dy: number;
  over: Column;
  before: number | null;
}

export const KanbanDemo: React.FC = () => {
  const [tasks, setTasks] = useState(START);
  const [title, setTitle] = useState('');
  const [drag, setDrag] = useState<Drag | null>(null);
  const start = useRef({ x: 0, y: 0 });
  const boardRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(START.length + 1);

  const dropTarget = (x: number, y: number, id: number) => {
    const columns = [...boardRef.current!.querySelectorAll<HTMLElement>('[data-column]')];
    // Nearest column, so a card dropped just outside the board still lands somewhere sensible
    const distance = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      return Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
    };
    const column = columns.reduce((a, b) => (distance(b) < distance(a) ? b : a));
    const before = [...column.querySelectorAll<HTMLElement>('[data-task]')].find((el) => {
      const r = el.getBoundingClientRect();
      return Number(el.dataset.task) !== id && y < r.top + r.height / 2;
    });
    return { over: column.dataset.column as Column, before: before ? Number(before.dataset.task) : null };
  };

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setTasks((all) => [{ id: nextId.current++, title: title.trim(), column: 'backlog' }, ...all]);
    setTitle('');
  };

  return (
    <div className="rounded-xl border border-line bg-canvas p-4 sm:p-6">
      <form onSubmit={add} className="flex gap-2">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          aria-label="New task"
          placeholder="New task"
          className="min-w-0 flex-1 rounded-md border border-line bg-surface px-3 py-2 placeholder:text-muted sm:max-w-xs"
        />
        <button type="submit" className={stageButton}>Add task</button>
      </form>

      <div ref={boardRef} className="mt-5 grid gap-4 md:grid-cols-3">
        {COLUMNS.map((col, index) => {
          const items = tasks.filter((t) => t.column === col.id);
          const over = drag?.over === col.id;
          return (
            <section key={col.id} data-column={col.id} aria-label={col.label} className={`rounded-lg border-2 border-dashed p-2 md:min-h-64 ${over ? 'border-pen' : 'border-transparent'}`}>
              <h3 className="px-1 font-semibold">
                {col.label} <span className="font-normal text-muted tabular-nums">{items.length}</span>
              </h3>
              <ul className="mt-2 space-y-2">
                {items.map((task) => {
                  const dragging = drag?.id === task.id;
                  return (
                    <li
                      key={task.id}
                      data-task={task.id}
                      style={dragging ? { transform: `translate(${drag.dx}px, ${drag.dy}px) rotate(1.5deg)` } : undefined}
                      className={`relative rounded-md border bg-surface p-3 ${dragging ? 'z-10 border-pen shadow-lg' : 'border-line'} ${
                        over && drag.before === task.id ? 'before:absolute before:inset-x-0 before:-top-1.5 before:h-1 before:rounded before:bg-pen' : ''
                      }`}
                    >
                      <div className="flex gap-2">
                        <span
                          aria-hidden
                          className={`-m-2 grid w-9 shrink-0 touch-none place-items-center text-muted ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
                          onPointerDown={(e) => {
                            if (e.button !== 0) return;
                            e.preventDefault();
                            e.currentTarget.setPointerCapture(e.pointerId);
                            start.current = { x: e.clientX, y: e.clientY };
                            setDrag({ id: task.id, dx: 0, dy: 0, over: col.id, before: null });
                          }}
                          onPointerMove={(e) => {
                            if (!dragging) return;
                            setDrag({ id: task.id, dx: e.clientX - start.current.x, dy: e.clientY - start.current.y, ...dropTarget(e.clientX, e.clientY, task.id) });
                          }}
                          onPointerUp={() => {
                            // A press without movement leaves the card where it is
                            if (drag && Math.hypot(drag.dx, drag.dy) > 4) setTasks((all) => place(all, drag.id, drag.over, drag.before));
                            setDrag(null);
                          }}
                          onPointerCancel={() => setDrag(null)}
                        >
                          <GripVertical className="h-4 w-4" />
                        </span>
                        <span className="flex-1 text-[15px] leading-snug">{task.title}</span>
                      </div>
                      {/* The same moves without dragging */}
                      <div className="mt-2 flex justify-end gap-1">
                        {([[-1, ArrowLeft], [1, ArrowRight]] as const).map(([step, Icon]) => {
                          const target = COLUMNS[index + step];
                          return target ? (
                            <button
                              key={step}
                              type="button"
                              aria-label={`Move “${task.title}” to ${target.label}`}
                              onClick={() => setTasks((all) => place(all, task.id, target.id, null))}
                              className="grid h-8 w-8 place-items-center rounded text-muted hover:bg-canvas hover:text-ink"
                            >
                              <Icon className="h-4 w-4" />
                            </button>
                          ) : null;
                        })}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
};

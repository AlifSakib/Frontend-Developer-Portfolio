import { useEffect, useRef, useState } from 'react';
import type React from 'react';

export interface Point {
  x: number;
  y: number;
}
export interface Size {
  w: number;
  h: number;
}

/** Tracks an element's size. Null until mounted, so prerendered HTML and hydration agree. */
export function useElementSize(ref: React.RefObject<HTMLElement | null>): Size | null {
  const [size, setSize] = useState<Size | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

/** Horizontal bezier between two ports, like the edges in a node editor. */
export function curve(a: Point, b: Point): string {
  const dx = Math.max(28, Math.abs(b.x - a.x) / 2);
  return `M${a.x} ${a.y} C ${a.x + dx} ${a.y}, ${b.x - dx} ${b.y}, ${b.x} ${b.y}`;
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Drag state for nodes on a board. Positions are fractions (0–1) of the free space
 * (board size minus node size), so a layout survives resizing and can be prerendered with CSS calc().
 */
export function useBoardNodes<Id extends string>(
  boardRef: React.RefObject<HTMLElement | null>,
  initial: Record<Id, Point>,
  { touch = true, keyboard = true }: { touch?: boolean; keyboard?: boolean } = {}
) {
  const [positions, setPositions] = useState(initial);
  const [draggingId, setDraggingId] = useState<Id | null>(null);
  const drag = useRef<{ id: Id; startX: number; startY: number; from: Point; moved: boolean } | null>(null);
  const suppressClick = useRef(false);

  const moveBy = (id: Id, el: HTMLElement, from: Point, dx: number, dy: number) => {
    const board = boardRef.current;
    if (!board) return;
    const freeW = Math.max(1, board.clientWidth - el.offsetWidth);
    const freeH = Math.max(1, board.clientHeight - el.offsetHeight);
    setPositions((all) => ({ ...all, [id]: { x: clamp(from.x + dx / freeW), y: clamp(from.y + dy / freeH) } }));
  };

  const nodeProps = (id: Id) => ({
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
      suppressClick.current = false;
      if (e.button !== 0 || (!touch && e.pointerType === 'touch')) return;
      drag.current = { id, startX: e.clientX, startY: e.clientY, from: positions[id], moved: false };
    },
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      const d = drag.current;
      if (!d || d.id !== id) return;
      const dx = e.clientX - d.startX;
      const dy = e.clientY - d.startY;
      if (!d.moved) {
        if (Math.hypot(dx, dy) < 4) return;
        // Capture only once it is really a drag, so plain clicks still reach links and inputs
        d.moved = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        setDraggingId(id);
      }
      moveBy(id, e.currentTarget, d.from, dx, dy);
    },
    onPointerUp: () => {
      suppressClick.current = drag.current?.moved ?? false;
      drag.current = null;
      setDraggingId(null);
    },
    onPointerCancel: () => {
      drag.current = null;
      setDraggingId(null);
    },
    onClickCapture: (e: React.MouseEvent) => {
      if (!suppressClick.current) return;
      suppressClick.current = false;
      e.preventDefault();
      e.stopPropagation();
    },
    onDragStart: (e: React.DragEvent) => e.preventDefault(),
    onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => {
      if (!keyboard || e.target !== e.currentTarget) return;
      const step = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key];
      if (!step) return;
      e.preventDefault();
      moveBy(id, e.currentTarget, positions[id], step[0], step[1]);
    },
  });

  return { positions, setPositions, draggingId, nodeProps };
}

/** Inline style that places a node of the given CSS width/height at its fractional position. */
export const placeNode = (pos: Point, width: string, height: string): React.CSSProperties => ({
  width,
  height,
  left: `calc((100% - ${width}) * ${pos.x})`,
  top: `calc((100% - ${height}) * ${pos.y})`,
});

/** Same placement in pixels, for drawing edges. */
export const nodeRect = (pos: Point, node: Size, board: Size) => ({
  x: (board.w - node.w) * pos.x,
  y: (board.h - node.h) * pos.y,
  ...node,
});

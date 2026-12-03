import { useEffect } from 'react';

/** Moves the soft `.spotlight` glow on whichever card is under the cursor (mouse/pen only). */
export function useSpotlight() {
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    let current: HTMLElement | null = null;

    const reset = (el: HTMLElement | null) => {
      el?.style.removeProperty('--spot-x');
      el?.style.removeProperty('--spot-y');
    };

    const onMove = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.<HTMLElement>('.spotlight') ?? null;
      if (current !== el) reset(current);
      current = el;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
      el.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
    };
    const onLeave = () => {
      reset(current);
      current = null;
    };

    document.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      document.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      reset(current);
    };
  }, []);
}

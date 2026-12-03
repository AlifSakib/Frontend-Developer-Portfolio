function applyTheme(dark: boolean) {
  document.documentElement.classList.toggle('dark', dark);
  try {
    localStorage.setItem('portfolio_dark_mode', JSON.stringify(dark));
  } catch {
    // ignore unavailable storage
  }
}

/**
 * Flips light/dark. When the browser supports View Transitions, the new theme
 * grows out in a circle from the point the user clicked (or the screen centre).
 */
export function toggleTheme(origin?: { x: number; y: number }) {
  const next = !document.documentElement.classList.contains('dark');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!document.startViewTransition || reduceMotion) {
    applyTheme(next);
    return;
  }

  const x = origin?.x ?? window.innerWidth / 2;
  const y = origin?.y ?? window.innerHeight / 2;
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

  const transition = document.startViewTransition(() => applyTheme(next));
  transition.ready
    .then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 550, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' }
      );
    })
    .catch(() => {
      // transition skipped; the theme is already applied
    });
}

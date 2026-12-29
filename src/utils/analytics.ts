type Gtag = (command: 'event', action: string, params: Record<string, unknown>) => void;

/** Sends a custom event to Google Analytics (the tag itself is loaded in index.html). */
export const trackEvent = (action: string, category: string, label?: string, value?: number) => {
  if (typeof window === 'undefined') return;
  const { gtag } = window as Window & { gtag?: Gtag };
  gtag?.('event', action, { event_category: category, event_label: label, value });
};

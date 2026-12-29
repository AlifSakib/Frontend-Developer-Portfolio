import { useCallback, useEffect, useRef, useState } from 'react';
import { projects } from '../data/portfolioData';
import type { Project } from '../types';
import { trackEvent } from '../utils/analytics';

const PREFIX = '#project/';
const fromHash = () => {
  const { hash } = window.location;
  return hash.startsWith(PREFIX) ? (projects.find((p) => p.id === hash.slice(PREFIX.length)) ?? null) : null;
};

/**
 * Keeps the open project in the URL (#project/docucanvas), so a project can be linked to
 * directly and the browser's Back button closes it.
 */
export function useProjectRoute() {
  const [project, setProject] = useState<Project | null>(null);
  const pushed = useRef(false);

  useEffect(() => {
    const sync = () => {
      const next = fromHash();
      if (!next) pushed.current = false;
      setProject(next);
    };
    sync();
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  const open = useCallback((next: Project) => {
    trackEvent('project_view', 'Projects', next.title);
    const url = `${PREFIX}${next.id}`;
    // Moving between projects replaces the entry, so one Back always returns to the page
    if (fromHash()) window.history.replaceState(null, '', url);
    else {
      window.history.pushState(null, '', url);
      pushed.current = true;
    }
    setProject(next);
  }, []);

  const close = useCallback(() => {
    if (!fromHash()) return;
    if (pushed.current) {
      window.history.back();
    } else {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
      setProject(null);
    }
  }, []);

  return { project, open, close };
}

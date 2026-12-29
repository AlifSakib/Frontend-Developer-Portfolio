import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Search, Hash, FolderOpen, Mail, Download, SunMoon, PenLine, Github, Linkedin,
} from 'lucide-react';
import { profile, projects, resumeFileName, resumeUrl } from '../data/portfolioData';
import type { Project } from '../types';
import { toggleTheme } from '../utils/theme';
import { trackEvent } from '../utils/analytics';

interface CommandPaletteProps {
  onClose: () => void;
  onSelectProject: (project: Project) => void;
  onStartAnnotate: () => void;
}

interface Command {
  id: string;
  group: 'Go to' | 'Projects' | 'Actions' | 'Links';
  label: string;
  hint?: string;
  icon: React.ElementType;
  run: () => void;
}

const SECTIONS = [
  ['home', 'Home'],
  ['highlights', 'At work'],
  ['work', 'Side projects'],
  ['about', 'About'],
  ['experience', 'Experience'],
  ['ai', 'How I use AI'],
  ['skills', 'Skills'],
  ['contact', 'Contact'],
] as const;

export const CommandPalette: React.FC<CommandPaletteProps> = ({ onClose, onSelectProject, onStartAnnotate }) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [notice, setNotice] = useState('');
  const dialogRef = useRef<HTMLDialogElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const commands = useMemo<Command[]>(() => {
    const goTo = (id: string) => () => document.getElementById(id)?.scrollIntoView();
    return [
      ...SECTIONS.map(([id, label]) => ({ id: `go-${id}`, group: 'Go to' as const, label, icon: Hash, run: goTo(id) })),
      ...projects.map((p) => ({
        id: `project-${p.id}`,
        group: 'Projects' as const,
        label: p.title,
        hint: p.category,
        icon: FolderOpen,
        run: () => onSelectProject(p),
      })),
      {
        id: 'copy-email',
        group: 'Actions',
        label: 'Copy email address',
        hint: profile.email,
        icon: Mail,
        run: () => void navigator.clipboard?.writeText(profile.email),
      },
      {
        id: 'download-cv',
        group: 'Actions',
        label: 'Download CV',
        icon: Download,
        run: () => {
          trackEvent('resume_download', 'Resume', 'Command menu');
          const a = document.createElement('a');
          a.href = resumeUrl;
          a.download = resumeFileName;
          a.click();
        },
      },
      { id: 'theme', group: 'Actions', label: 'Toggle dark / light theme', icon: SunMoon, run: () => toggleTheme() },
      { id: 'annotate', group: 'Actions', label: 'Draw on this page', hint: 'annotate', icon: PenLine, run: onStartAnnotate },
      { id: 'github', group: 'Links', label: 'GitHub', icon: Github, run: () => window.open(profile.githubUrl, '_blank', 'noopener') },
      { id: 'linkedin', group: 'Links', label: 'LinkedIn', icon: Linkedin, run: () => window.open(profile.linkedinUrl, '_blank', 'noopener') },
    ];
  }, [onSelectProject, onStartAnnotate]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((c) => `${c.label} ${c.hint ?? ''} ${c.group}`.toLowerCase().includes(q));
  }, [commands, query]);

  useEffect(() => setActiveIndex(0), [query]);
  // Layout effect: closing before React removes the dialog returns focus to where it was
  useLayoutEffect(() => {
    const dialog = dialogRef.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  useEffect(() => {
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`)
      ?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  const execute = (cmd: Command) => {
    trackEvent('command_menu', 'Navigation', cmd.id);
    if (cmd.id === 'copy-email') {
      cmd.run();
      setNotice('Email copied to clipboard');
      setTimeout(onClose, 700);
      return;
    }
    onClose();
    // Let the palette close before scrolling / opening anything
    requestAnimationFrame(() => cmd.run());
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (results.length ? (i + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (results.length ? (i - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      execute(results[activeIndex]);
    }
  };

  let lastGroup = '';

  return (
    <dialog
      ref={dialogRef}
      aria-label="Command menu"
      onClose={() => !dialogRef.current?.open && onClose()}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onKeyDown={onKeyDown}
      className="drawer-in mx-auto mt-[12vh] w-[min(36rem,calc(100vw-2rem))] max-w-none overflow-hidden rounded-xl border border-line bg-surface p-0 text-ink shadow-2xl"
    >
      <div className="flex items-center gap-3 border-b border-line px-4">
        <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden />
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search sections, projects, actions"
          className="h-14 w-full bg-transparent text-base outline-none placeholder:text-muted"
          role="combobox"
          aria-label="Search commands"
          aria-expanded="true"
          aria-controls="command-list"
          aria-activedescendant={results[activeIndex] ? `cmd-${results[activeIndex].id}` : undefined}
        />
      </div>

      {notice ? (
        <p className="px-4 py-10 text-center font-medium text-ok" role="status">
          {notice}
        </p>
      ) : results.length === 0 ? (
        <p className="px-4 py-10 text-center text-muted">Nothing matches “{query}”</p>
      ) : (
        <ul id="command-list" ref={listRef} role="listbox" aria-label="Commands" className="max-h-[min(60vh,25rem)] overflow-y-auto p-2">
          {results.map((cmd, i) => {
            const showGroup = cmd.group !== lastGroup;
            lastGroup = cmd.group;
            const Icon = cmd.icon;
            const active = i === activeIndex;
            return (
              <React.Fragment key={cmd.id}>
                {showGroup && (
                  <li role="presentation" className="px-3 pt-3 pb-1 text-sm text-muted">
                    {cmd.group}
                  </li>
                )}
                <li
                  id={`cmd-${cmd.id}`}
                  role="option"
                  aria-selected={active}
                  data-index={i}
                  onMouseMove={() => setActiveIndex(i)}
                  onClick={() => execute(cmd)}
                  className={`flex cursor-pointer items-center gap-3 rounded-md px-3 py-2.5 text-[15px] ${active ? 'bg-canvas' : ''}`}
                >
                  <Icon className="h-4 w-4 shrink-0 text-muted" aria-hidden />
                  <span className="flex-1 truncate">{cmd.label}</span>
                  {cmd.hint && <span className="truncate text-sm text-muted">{cmd.hint}</span>}
                </li>
              </React.Fragment>
            );
          })}
        </ul>
      )}
    </dialog>
  );
};

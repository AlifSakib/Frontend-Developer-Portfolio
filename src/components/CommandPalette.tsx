import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Search, Hash, FolderOpen, Mail, Download, SunMoon, PenLine, Github, Linkedin, CornerDownLeft,
} from 'lucide-react';
import { profile, projects, resumeUrl } from '../data/portfolioData';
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
  ['about', 'About'],
  ['highlights', 'At work'],
  ['work', 'Side projects'],
  ['experience', 'Experience'],
  ['skills', 'Skills'],
  ['contact', 'Contact'],
] as const;

export const CommandPalette: React.FC<CommandPaletteProps> = ({ onClose, onSelectProject, onStartAnnotate }) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [notice, setNotice] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const commands = useMemo<Command[]>(() => {
    const goTo = (id: string) => () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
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
          a.download = 'Alif_Sakib_Frontend_Developer_CV.pdf';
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
  useEffect(() => inputRef.current?.focus(), []);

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
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  let lastGroup = '';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      className="fixed inset-0 z-[60] flex items-start justify-center bg-zinc-950/40 px-4 pt-[12vh] backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Command menu"
        initial={{ opacity: 0, scale: 0.96, y: -8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: -8 }}
        transition={{ duration: 0.18 }}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={onKeyDown}
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
      >
        <div className="flex items-center gap-3 border-b border-zinc-200 px-4 dark:border-zinc-800">
          <Search className="h-4 w-4 shrink-0 text-zinc-400" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search sections, projects, actions…"
            className="h-14 w-full bg-transparent text-sm text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-white"
            role="combobox"
            aria-expanded="true"
            aria-controls="command-list"
            aria-activedescendant={results[activeIndex] ? `cmd-${results[activeIndex].id}` : undefined}
          />
          <kbd className="rounded-md border border-zinc-200 px-1.5 py-0.5 text-[10px] text-zinc-400 dark:border-zinc-700">ESC</kbd>
        </div>

        {notice ? (
          <p className="px-4 py-10 text-center text-sm font-medium text-emerald-600 dark:text-emerald-400" role="status">
            {notice}
          </p>
        ) : (
          <ul id="command-list" ref={listRef} role="listbox" className="max-h-[min(60vh,24rem)] overflow-y-auto p-2">
            {results.length === 0 && <li className="px-3 py-8 text-center text-sm text-zinc-500">Nothing found for "{query}"</li>}
            {results.map((cmd, i) => {
              const showGroup = cmd.group !== lastGroup;
              lastGroup = cmd.group;
              const Icon = cmd.icon;
              const active = i === activeIndex;
              return (
                <React.Fragment key={cmd.id}>
                  {showGroup && (
                    <li role="presentation" className="px-3 pt-3 pb-1 text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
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
                    className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${
                      active ? 'bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-white' : 'text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="flex-1 truncate">{cmd.label}</span>
                    {cmd.hint && <span className="truncate text-xs text-zinc-400">{cmd.hint}</span>}
                    {active && <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-zinc-400" />}
                  </li>
                </React.Fragment>
              );
            })}
          </ul>
        )}
      </motion.div>
    </motion.div>
  );
};

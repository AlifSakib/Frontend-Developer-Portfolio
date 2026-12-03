import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X, Moon, Sun, Download, Command } from 'lucide-react';
import { resumeUrl } from '../data/portfolioData';
import { trackEvent } from '../utils/analytics';
import { toggleTheme } from '../utils/theme';

const NAV_LINKS = [
  { name: 'About', id: 'about' },
  { name: 'Work', id: 'highlights' },
  { name: 'Projects', id: 'work' },
  { name: 'Experience', id: 'experience' },
  { name: 'Skills', id: 'skills' },
  { name: 'Contact', id: 'contact' },
];

interface NavbarProps {
  onOpenPalette: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenPalette }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [active, setActive] = useState('');

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Highlight the section currently in the middle of the viewport
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
          // Clear the highlight when the active section leaves the middle of the screen
          else setActive((current) => (current === entry.target.id ? '' : current));
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    ['home', ...NAV_LINKS.map((l) => l.id)].forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setIsMenuOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isMenuOpen]);

  const themeButton = (
    <button
      onClick={(e) => toggleTheme({ x: e.clientX, y: e.clientY })}
      className="rounded-full p-2.5 text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
      aria-label="Toggle dark mode"
    >
      {/* Both icons are rendered and CSS picks one, so prerendered HTML matches every theme */}
      <Moon className="h-4 w-4 dark:hidden" />
      <Sun className="hidden h-4 w-4 dark:block" />
    </button>
  );

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-5">
      <div
        className={`mx-auto flex max-w-6xl items-center justify-between rounded-full px-4 py-2 transition-all duration-300 sm:px-5 ${
          isScrolled || isMenuOpen
            ? 'border border-zinc-200/80 bg-white/80 shadow-lg shadow-zinc-900/5 backdrop-blur-xl dark:border-zinc-800/80 dark:bg-zinc-950/80'
            : 'border border-transparent'
        }`}
      >
        <a href="#home" className="flex items-center gap-2 font-extrabold tracking-tight text-zinc-900 dark:text-white">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-linear-to-br from-brand-500 to-violet-500 text-sm text-white">
            A
          </span>
          <span className="text-base">Alif Sakib</span>
        </a>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              className={`relative isolate rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                active === link.id
                  ? 'text-zinc-900 dark:text-white'
                  : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
              }`}
            >
              {active === link.id && (
                <motion.span
                  layoutId="nav-pill"
                  className="absolute inset-0 -z-10 rounded-full bg-zinc-100 dark:bg-zinc-800"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                />
              )}
              {link.name}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-1 md:flex">
          <button
            onClick={onOpenPalette}
            className="mr-1 inline-flex items-center gap-1.5 rounded-full border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-500 transition hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-white"
            aria-label="Open command menu"
          >
            <Command className="h-3.5 w-3.5" />
            <kbd className="font-sans">K</kbd>
          </button>
          {themeButton}
          <a
            href={resumeUrl}
            download="Alif_Sakib_Frontend_Developer_CV.pdf"
            onClick={() => trackEvent('resume_download', 'Resume', 'Navbar')}
            className="ml-1 inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            <Download className="h-3.5 w-3.5" /> CV
          </a>
        </div>

        <div className="flex items-center gap-1 md:hidden">
          {themeButton}
          <button
            onClick={() => setIsMenuOpen((o) => !o)}
            className="rounded-full p-2.5 text-zinc-800 transition hover:bg-zinc-100 dark:text-zinc-100 dark:hover:bg-zinc-800"
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="mx-auto mt-2 max-w-6xl rounded-3xl border border-zinc-200 bg-white p-3 shadow-xl md:hidden dark:border-zinc-800 dark:bg-zinc-950"
            aria-label="Mobile"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={() => setIsMenuOpen(false)}
                className="block rounded-2xl px-4 py-3 text-base font-medium text-zinc-800 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-900"
              >
                {link.name}
              </a>
            ))}
            <a
              href={resumeUrl}
              download="Alif_Sakib_Frontend_Developer_CV.pdf"
              onClick={() => trackEvent('resume_download', 'Resume', 'Mobile menu')}
              className="mt-2 flex items-center justify-center gap-2 rounded-2xl bg-zinc-900 px-4 py-3 text-sm font-semibold text-white dark:bg-white dark:text-zinc-900"
            >
              <Download className="h-4 w-4" /> Download CV
            </a>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};

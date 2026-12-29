import React, { useEffect, useState } from 'react';
import { Menu, Moon, PenLine, Search, Sun, X } from 'lucide-react';
import { profile, resumeFileName, resumeUrl } from '../data/portfolioData';
import { trackEvent } from '../utils/analytics';
import { toggleTheme } from '../utils/theme';

const NAV_LINKS = [
  { name: 'Work', id: 'highlights' },
  { name: 'Projects', id: 'work' },
  { name: 'About', id: 'about' },
  { name: 'Experience', id: 'experience' },
  { name: 'Skills', id: 'skills' },
  { name: 'Contact', id: 'contact' },
];

interface NavbarProps {
  onOpenPalette: () => void;
  onStartAnnotate: () => void;
}

const iconButton = 'grid h-11 w-11 place-items-center rounded-md text-muted transition-colors hover:bg-canvas hover:text-ink lg:h-10 lg:w-10';

export const Navbar: React.FC<NavbarProps> = ({ onOpenPalette, onStartAnnotate }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [active, setActive] = useState('');

  // Mark the section currently in the middle of the viewport
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
          else setActive((current) => (current === entry.target.id ? '' : current));
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    NAV_LINKS.forEach(({ id }) => {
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

  const cvLink = (from: string, className: string) => (
    <a href={resumeUrl} download={resumeFileName} onClick={() => trackEvent('resume_download', 'Resume', from)} className={className}>
      Download CV
    </a>
  );

  return (
    <header className="no-print fixed inset-x-0 top-0 z-40 border-b border-line bg-page">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-5 sm:px-8">
        <a href="#home" className="font-display text-xl font-bold tracking-tight">
          {profile.name}
        </a>

        <nav className="ml-auto hidden h-full lg:flex" aria-label="Main">
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              aria-current={active === link.id ? 'true' : undefined}
              className={`flex h-full items-center border-b-3 px-3 pt-[3px] text-[15px] font-medium transition-colors ${
                active === link.id ? 'border-pen text-ink' : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              {link.name}
            </a>
          ))}
        </nav>

        <div className="flex items-center max-lg:ml-auto">
          <button type="button" onClick={onOpenPalette} className={`${iconButton} max-lg:hidden`} aria-label="Search this site" title="Search (Ctrl K)">
            <Search className="h-[18px] w-[18px]" />
          </button>
          <button type="button" onClick={onStartAnnotate} className={`${iconButton} max-lg:hidden`} aria-label="Draw on this page" title="Draw on this page">
            <PenLine className="h-[18px] w-[18px]" />
          </button>
          <button
            type="button"
            onClick={(e) => toggleTheme(e.detail ? { x: e.clientX, y: e.clientY } : undefined)}
            className={iconButton}
            aria-label="Switch between light and dark theme"
          >
            {/* Both icons are rendered and CSS picks one, so prerendered HTML matches every theme */}
            <Moon className="h-[18px] w-[18px] dark:hidden" />
            <Sun className="hidden h-[18px] w-[18px] dark:block" />
          </button>
          {cvLink('Navbar', 'ml-3 inline-flex h-10 items-center rounded-lg bg-ink px-4 text-[15px] font-semibold text-page transition-colors hover:bg-pen hover:text-on-pen max-lg:hidden')}
          <button
            type="button"
            onClick={() => setIsMenuOpen((o) => !o)}
            className={`${iconButton} -mr-2 text-ink lg:hidden`}
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <nav id="mobile-menu" className="drawer-in max-h-[calc(100svh-4rem)] overflow-y-auto border-t border-line bg-page px-5 pt-2 pb-5 sm:px-8 lg:hidden" aria-label="Main">
          {NAV_LINKS.map((link) => (
            <a key={link.id} href={`#${link.id}`} onClick={() => setIsMenuOpen(false)} className="block border-b border-line py-3.5 font-display text-xl font-semibold">
              {link.name}
            </a>
          ))}
          <div className="mt-5 flex flex-wrap gap-3">
            {cvLink('Mobile menu', 'inline-flex h-11 items-center rounded-lg bg-ink px-5 font-semibold text-page')}
            <button
              type="button"
              onClick={() => {
                setIsMenuOpen(false);
                onStartAnnotate();
              }}
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-line px-4 font-semibold"
            >
              <PenLine className="h-4 w-4" aria-hidden /> Draw on this page
            </button>
          </div>
        </nav>
      )}
    </header>
  );
};

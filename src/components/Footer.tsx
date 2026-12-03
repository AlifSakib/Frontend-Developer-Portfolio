import React from 'react';
import { ArrowUp, Github, Linkedin, Mail } from 'lucide-react';
import { profile } from '../data/portfolioData';

export const Footer: React.FC = () => (
  <footer className="border-t border-zinc-200 py-10 dark:border-zinc-800">
    <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-5 sm:flex-row sm:px-8">
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        © {new Date().getFullYear()} {profile.formalName}. Built with React, TypeScript &amp; Tailwind CSS.
      </p>
      <div className="flex items-center gap-1">
        {[
          { href: profile.githubUrl, label: 'GitHub', icon: Github },
          { href: profile.linkedinUrl, label: 'LinkedIn', icon: Linkedin },
          { href: `mailto:${profile.email}`, label: 'Email', icon: Mail },
        ].map(({ href, label, icon: Icon }) => (
          <a
            key={label}
            href={href}
            target={href.startsWith('http') ? '_blank' : undefined}
            rel="noreferrer"
            aria-label={label}
            className="rounded-full p-2.5 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-white"
          >
            <Icon className="h-4 w-4" />
          </a>
        ))}
        <a
          href="#home"
          aria-label="Back to top"
          className="ml-2 rounded-full border border-zinc-200 p-2.5 text-zinc-600 transition hover:-translate-y-0.5 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:text-white"
        >
          <ArrowUp className="h-4 w-4" />
        </a>
      </div>
    </div>
  </footer>
);

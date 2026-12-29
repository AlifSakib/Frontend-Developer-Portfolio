import React from 'react';
import { profile } from '../data/portfolioData';

export const Footer: React.FC = () => (
  <footer className="border-t border-line">
    <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-5 py-8 text-[15px] text-muted sm:flex-row sm:px-8">
      <p>
        © {new Date().getFullYear()} {profile.formalName}. Built with React, TypeScript and Tailwind CSS.
      </p>
      <p className="flex flex-wrap gap-x-6 gap-y-2">
        <a className="hover:text-ink" href="https://github.com/AlifSakib/Frontend-Developer-Portfolio" target="_blank" rel="noreferrer">
          Source of this site
        </a>
        <a className="hover:text-ink" href="#home">
          Back to top
        </a>
      </p>
    </div>
  </footer>
);

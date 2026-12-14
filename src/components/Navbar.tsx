import React, { useState } from 'react';
import { Github, Menu, Moon, SlidersHorizontal, Sun, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { PERMANENT_GITHUB_URL } from '../data/defaultPortfolio';

export const Navbar: React.FC = () => {
  const { data, theme, toggleTheme, navigate, openEditorAt } = usePortfolio();
  const [mobileOpen, setMobileOpen] = useState(false);

  const githubHref =
    data.profile.githubUrl && data.profile.githubUrl !== 'https://github.com'
      ? data.profile.githubUrl
      : PERMANENT_GITHUB_URL;

  const navItems = [
    { label: 'About', href: '#about' },
    { label: 'Expertise', href: '#skills' },
    { label: 'Projects', href: '#projects' },
    { label: 'GitHub', href: '#github' },
    { label: 'Academic', href: '#education' },
  ];

  const handleNavClick = (href: string) => {
    setMobileOpen(false);
    navigate(href);
  };

  return (
    <div className="sticky top-0 z-40 no-print">
      {/* Slim Navy Top Information Bar (Executive Academic Pattern) */}
      <div className="hidden md:block bg-[#0B1F3F] dark:bg-[#07101E] text-[#A9B7CC] text-xs border-b border-white/10">
        <div className="max-w-[1180px] mx-auto px-5 h-9 flex items-center justify-between gap-4">
          <span className="font-medium text-[#E9EEF6] truncate">
            BS Mathematics · CASPAM, Bahauddin Zakariya University, Multan
          </span>

          <div className="flex items-center gap-5 shrink-0">
            <a
              href={data.profile.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#E9EEF6] hover:text-[#D8B56F] transition-colors"
            >
              LinkedIn
            </a>
            <a
              href={githubHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#E9EEF6] hover:text-[#D8B56F] transition-colors"
              aria-label="GitHub profile"
            >
              <Github className="w-3.5 h-3.5 shrink-0" />
              <span>GitHub</span>
            </a>
            <a
              href={`mailto:${data.profile.email}`}
              className="text-[#E9EEF6] hover:text-[#D8B56F] transition-colors"
            >
              {data.profile.email}
            </a>
            <button
              type="button"
              onClick={() => openEditorAt('profile')}
              className="inline-flex items-center gap-1.5 text-[#D8B56F] hover:text-white transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-3 h-3" />
              <span>Edit Portfolio</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Executive Header */}
      <header className="bg-white/90 dark:bg-[#0A1322]/90 backdrop-blur-md border-b border-[#DFE4EB] dark:border-[#1F2E46]">
        <div className="max-w-[1180px] mx-auto px-5 h-[72px] flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand Mark + Name */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              setMobileOpen(false);
              navigate('/');
            }}
            className="flex items-center gap-3 text-[#0B1A30] dark:text-[#EEF3FA] whitespace-nowrap shrink-0"
          >
            <span className="w-9 h-9 rounded-[9px] bg-[#0B1F3F] dark:bg-[#07101E] text-white border border-[#C9D1DC] dark:border-[#2B3D5A] grid place-items-center font-display text-sm font-extrabold tracking-tight">
              MM
            </span>
            <span className="font-display text-base sm:text-lg font-extrabold tracking-tight">
              {data.profile.name}
            </span>
          </a>

          {/* Zone 2: 5 Single-Line Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-1 text-[15px] font-medium text-[#0B1A30] dark:text-[#EEF3FA]"
          >
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.href);
                }}
                className="px-3.5 py-3 border-y-2 border-transparent hover:text-[#173DA3] dark:hover:text-[#A9C0FF] hover:border-b-[#173DA3] dark:hover:border-b-[#A9C0FF] transition-colors whitespace-nowrap shrink-0"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: GitHub Icon + Theme Toggle + Primary Pill CTA + Mobile Trigger */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <a
              href={githubHref}
              target="_blank"
              rel="noopener noreferrer"
              className="w-9 h-9 rounded-[9px] border border-[#DFE4EB] dark:border-[#1F2E46] hover:bg-[#F4F6F9] dark:hover:bg-[#0F1B2E] text-[#2A3648] dark:text-[#C9D3E1] hover:text-[#173DA3] dark:hover:text-[#A9C0FF] grid place-items-center transition-colors shrink-0"
              aria-label="Open GitHub Profile"
              title="GitHub Profile"
            >
              <Github className="w-4 h-4" />
            </a>

            <button
              type="button"
              onClick={toggleTheme}
              className="w-9 h-9 rounded-[9px] border border-[#DFE4EB] dark:border-[#1F2E46] hover:bg-[#F4F6F9] dark:hover:bg-[#0F1B2E] text-[#2A3648] dark:text-[#C9D3E1] grid place-items-center transition-colors cursor-pointer"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              title={theme === 'dark' ? 'Switch to Executive Light' : 'Switch to Dark Navy'}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => handleNavClick('#contact')}
              className="hidden sm:inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-[#173DA3] hover:bg-[#12305C] dark:bg-[#1F4FD1] dark:hover:bg-[#173DA3] text-white text-sm font-semibold shadow-[0_4px_14px_rgba(23,61,163,0.25)] transition-all hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Contact
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden w-9 h-9 rounded-[9px] border border-[#DFE4EB] dark:border-[#1F2E46] text-[#0B1A30] dark:text-[#EEF3FA] grid place-items-center cursor-pointer"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#DFE4EB] dark:border-[#1F2E46] bg-white dark:bg-[#0A1322] px-5 py-4 space-y-1">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.href);
                }}
                className="block py-3 px-2 border-b border-[#DFE4EB] dark:border-[#1F2E46] text-sm font-medium text-[#0B1A30] dark:text-[#EEF3FA] hover:text-[#173DA3]"
              >
                {item.label}
              </a>
            ))}
            <a
              href={githubHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between py-3 px-2 border-b border-[#DFE4EB] dark:border-[#1F2E46] text-sm font-medium text-[#0B1A30] dark:text-[#EEF3FA] hover:text-[#173DA3]"
            >
              <span className="inline-flex items-center gap-2">
                <Github className="w-4 h-4 text-[#173DA3] dark:text-[#A9C0FF]" />
                <span>GitHub Profile</span>
              </span>
              <span className="text-xs text-[#5B687A] dark:text-[#96A3B6]">↗</span>
            </a>
            <div className="pt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleNavClick('#contact')}
                className="flex-1 py-2.5 rounded-full bg-[#173DA3] text-white text-sm font-semibold cursor-pointer"
              >
                Contact
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openEditorAt('profile');
                }}
                className="px-4 py-2.5 rounded-full border border-[#DFE4EB] dark:border-[#1F2E46] text-xs font-semibold text-[#0B1A30] dark:text-[#EEF3FA] cursor-pointer"
              >
                Edit Portfolio
              </button>
            </div>
          </div>
        )}
      </header>
    </div>
  );
};

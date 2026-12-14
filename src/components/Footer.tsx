import React from 'react';
import { Github, Linkedin, Mail } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { PERMANENT_GITHUB_URL, PERMANENT_GITHUB_USERNAME } from '../data/defaultPortfolio';

export const Footer: React.FC = () => {
  const { data, navigate } = usePortfolio();
  const { profile, education } = data;
  const githubHref =
    profile.githubUrl && profile.githubUrl !== 'https://github.com'
      ? profile.githubUrl
      : PERMANENT_GITHUB_URL;
  const githubHandle = profile.githubUsername?.trim() || PERMANENT_GITHUB_USERNAME;

  return (
    <footer className="bg-[#0B1F3F] dark:bg-[#07101E] text-[#A9B7CC] border-t border-white/10 pt-14 pb-10 no-print">
      <div className="max-w-[1180px] mx-auto px-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/10">
          <div className="md:col-span-5 space-y-3">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigate('/');
              }}
              className="inline-flex items-center gap-3 text-white font-display font-extrabold tracking-tight"
            >
              <span className="w-9 h-9 rounded-[9px] bg-white/10 border border-white/20 grid place-items-center text-sm">
                MM
              </span>
              <span className="text-lg">{profile.name}</span>
            </a>
            <p className="text-sm text-[#A9B7CC] leading-relaxed max-w-sm">
              {education.degree}, {education.department}
              <br />
              {education.institution}, {education.location}
            </p>
            <p className="text-sm">
              <a
                href={`mailto:${profile.email}`}
                className="text-white hover:text-[#D8B56F] transition-colors"
              >
                {profile.email}
              </a>
            </p>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h4 className="font-display text-xs font-bold uppercase tracking-[0.14em] text-[#D8B56F]">
              Site
            </h4>
            <ul className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm">
              {[
                { label: 'About', to: '#about' },
                { label: 'Expertise', to: '#skills' },
                { label: 'Projects', to: '#projects' },
                { label: 'GitHub', to: '#github' },
                { label: 'Academic', to: '#education' },
                { label: 'Experience', to: '#experience' },
                { label: 'Curriculum Vitae', to: '#resume' },
                { label: 'Contact', to: '#contact' },
              ].map((link) => (
                <li key={link.to}>
                  <a
                    href={link.to}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(link.to);
                    }}
                    className="text-[#E9EEF6] hover:text-[#D8B56F] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="font-display text-xs font-bold uppercase tracking-[0.14em] text-[#D8B56F]">
              Profiles
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[#E9EEF6] hover:text-[#D8B56F] transition-colors"
                >
                  <Linkedin className="w-4 h-4 shrink-0" />
                  <span>LinkedIn ↗</span>
                </a>
              </li>
              <li>
                <a
                  href={githubHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[#E9EEF6] hover:text-[#D8B56F] transition-colors"
                >
                  <Github className="w-4 h-4 shrink-0" />
                  <span>GitHub (@{githubHandle}) ↗</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${profile.email}`}
                  className="inline-flex items-center gap-2 text-[#E9EEF6] hover:text-[#D8B56F] transition-colors"
                >
                  <Mail className="w-4 h-4 shrink-0" />
                  <span>Email ↗</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#A9B7CC]">
          <span>© {new Date().getFullYear()} {profile.name}. All rights reserved.</span>
          <span>{profile.location}</span>
        </div>
      </div>
    </footer>
  );
};

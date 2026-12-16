import React, { useState } from 'react';
import { Github } from 'lucide-react';
import { motion } from 'motion/react';
import { usePortfolio } from '../context/PortfolioContext';
import { PERMANENT_GITHUB_URL, PERMANENT_PORTRAIT_URL } from '../data/defaultPortfolio';

export const HeroSection: React.FC = () => {
  const { data, navigate, githubData } = usePortfolio();
  const [imgError, setImgError] = useState(false);

  const { profile, education, projects, skills } = data;
  const resolvedPortrait =
    !imgError && profile.portraitUrl ? profile.portraitUrl : PERMANENT_PORTRAIT_URL;

  const hasConnectedGithub = Boolean(profile.githubUsername?.trim());

  const summaryMetrics = [
    {
      value: String(projects.length).padStart(2, '0'),
      label: 'Featured Projects',
      sub: 'Systems, Math, BI & ML',
    },
    {
      value: String(skills.length).padStart(2, '0'),
      label: 'Technical Domains',
      sub: 'Python, SQL, BI, Modelling',
    },
    {
      value: '09',
      label: 'FMCG Modules',
      sub: 'Inventory to Forecasting',
    },
    {
      value: 'CASPAM',
      label: education.degree,
      sub: 'BZU Multan, Pakistan',
    },
    hasConnectedGithub && githubData
      ? {
          value: String(githubData.profile.publicRepos),
          label: 'GitHub Repositories',
          sub: `@${githubData.profile.login} · Live Sync`,
        }
      : {
          value: '3NF',
          label: 'PostgreSQL Design',
          sub: 'Relational & FEFO Logic',
        },
  ];

  return (
    <>
      <section className="relative overflow-hidden bg-[#0B1F3F] dark:bg-[#07101E] text-[#E9EEF6]">
        {/* Dual Atmospheric Radial Gradients matching Executive Navy Aesthetic */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_480px_at_85%_-10%,rgba(78,121,230,0.28),transparent_60%),radial-gradient(600px_400px_at_-10%_110%,rgba(176,135,58,0.16),transparent_60%)]"
        />

        {/* Mathematical Network Graph Watermark (Gold & White Nodes) */}
        <svg
          className="pointer-events-none absolute -right-14 -top-10 w-[560px] h-[560px] opacity-[0.14]"
          viewBox="0 0 600 600"
          aria-hidden="true"
        >
          <g stroke="#ffffff" strokeWidth="2.6" fill="none">
            <line x1="300" y1="50" x2="537.8" y2="222.7" />
            <line x1="537.8" y1="222.7" x2="446.9" y2="502.3" />
            <line x1="446.9" y1="502.3" x2="153.1" y2="502.3" />
            <line x1="153.1" y1="502.3" x2="62.2" y2="222.7" />
            <line x1="62.2" y1="222.7" x2="300" y2="50" />
            <line x1="300" y1="50" x2="300" y2="180" />
            <line x1="537.8" y1="222.7" x2="414.1" y2="262.9" />
            <line x1="446.9" y1="502.3" x2="370.5" y2="397.1" />
            <line x1="153.1" y1="502.3" x2="229.5" y2="397.1" />
            <line x1="62.2" y1="222.7" x2="185.9" y2="262.9" />
            <line x1="300" y1="180" x2="370.5" y2="397.1" />
            <line x1="414.1" y1="262.9" x2="229.5" y2="397.1" />
            <line x1="370.5" y1="397.1" x2="185.9" y2="262.9" />
            <line x1="229.5" y1="397.1" x2="300" y2="180" />
            <line x1="185.9" y1="262.9" x2="414.1" y2="262.9" />
          </g>
          <circle cx="300" cy="50" r="13" fill="#D8B56F" />
          <circle cx="537.8" cy="222.7" r="9" fill="#FFFFFF" />
          <circle cx="446.9" cy="502.3" r="13" fill="#D8B56F" />
          <circle cx="153.1" cy="502.3" r="9" fill="#FFFFFF" />
          <circle cx="62.2" cy="222.7" r="9" fill="#FFFFFF" />
          <circle cx="300" cy="180" r="9" fill="#FFFFFF" />
          <circle cx="414.1" cy="262.9" r="9" fill="#FFFFFF" />
          <circle cx="370.5" cy="397.1" r="9" fill="#FFFFFF" />
          <circle cx="229.5" cy="397.1" r="13" fill="#D8B56F" />
          <circle cx="185.9" cy="262.9" r="9" fill="#FFFFFF" />
        </svg>

        <div className="relative max-w-[1180px] mx-auto px-5 pt-16 pb-24 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Left Column (1.35fr equivalent) */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="lg:col-span-7"
            >
              <div className="eyebrow-bar text-[#D8B56F] mb-4">
                Mathematics · Data Analytics · Systems
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight text-white leading-[1.08] mb-3">
                {profile.name}
              </h1>

              <p className="text-base sm:text-[17px] font-semibold text-white mb-1.5">
                {profile.roleLine}
              </p>

              <p className="text-sm sm:text-base text-[#A9B7CC] mb-6">
                {education.department}, {education.institution} ({education.location})
              </p>

              <p className="text-base sm:text-[17.5px] text-[#E9EEF6]/90 leading-relaxed max-w-[58ch] mb-7">
                “{profile.tagline}” {profile.heroIntro}
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('#dbms-preview')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-[10px] bg-white hover:bg-[#E9EEF6] text-[#0B1F3F] text-sm font-semibold transition-colors cursor-pointer"
                >
                  Live DBMS preview
                </button>
                <button
                  type="button"
                  onClick={() => navigate('#projects')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-[10px] border border-[#D8B56F]/60 hover:bg-[#D8B56F]/15 text-[#F6E5BE] text-sm font-semibold transition-colors cursor-pointer"
                >
                  Explore projects
                </button>
                <button
                  type="button"
                  onClick={() => navigate('#contact')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-[10px] border border-white/30 hover:bg-white/10 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Contact me
                </button>
                <button
                  type="button"
                  onClick={() => navigate('#resume')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-[10px] border border-white/30 hover:bg-white/10 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Download CV
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-7 text-sm text-[#A9B7CC]">
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  LinkedIn ↗
                </a>
                <a
                  href={
                    profile.githubUrl && profile.githubUrl !== 'https://github.com'
                      ? profile.githubUrl
                      : PERMANENT_GITHUB_URL
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
                >
                  <Github className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    GitHub{profile.githubUsername ? ` (@${profile.githubUsername})` : ''} ↗
                  </span>
                </a>
                <a
                  href={`mailto:${profile.email}`}
                  className="hover:text-white transition-colors"
                >
                  {profile.email} ↗
                </a>
              </div>
            </motion.div>

            {/* Right Column: Portrait Frame (4:5 aspect, permanently locked to user's portrait) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.05 }}
              className="lg:col-span-5 flex justify-center lg:justify-end"
            >
              <div className="relative w-full max-w-[350px]">
                <div className="aspect-[4/5] rounded-[18px] overflow-hidden bg-gradient-to-br from-[#1A3A6E] to-[#0D2346] border border-white/15 shadow-[0_30px_60px_rgba(0,0,0,0.35)]">
                  <img
                    src={resolvedPortrait}
                    alt={`Portrait of ${profile.name}`}
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Overlapping 5-Column Executive Summary Strip */}
      <div className="max-w-[1180px] mx-auto px-5 -mt-11 relative z-10">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 border border-[#DFE4EB] dark:border-[#1F2E46] rounded-[14px] bg-white dark:bg-[#0A1322] shadow-[0_1px_2px_rgba(11,26,48,0.05),0_8px_24px_rgba(11,26,48,0.06)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.28)] overflow-hidden">
          {summaryMetrics.map((m, idx) => (
            <div
              key={m.label}
              className={`p-5 sm:p-6 border-[#DFE4EB] dark:border-[#1F2E46] ${
                idx > 0 ? 'lg:border-l' : ''
              } ${idx % 2 === 1 ? 'border-l sm:border-l' : ''} ${
                idx >= 2 ? 'border-t lg:border-t-0' : ''
              }`}
            >
              <b className="block font-display text-2xl sm:text-[1.95rem] font-extrabold leading-none tracking-tight text-[#0B1A30] dark:text-[#EEF3FA] tabular-nums">
                {m.value}
              </b>
              <span className="block font-semibold text-sm text-[#0B1A30] dark:text-[#EEF3FA] mt-2">
                {m.label}
              </span>
              <em className="block not-italic text-xs text-[#8A95A5] dark:text-[#6F7C90] mt-0.5">
                {m.sub}
              </em>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

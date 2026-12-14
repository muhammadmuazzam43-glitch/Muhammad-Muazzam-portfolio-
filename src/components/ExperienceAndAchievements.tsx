import React from 'react';
import { Award, CheckCircle2, ExternalLink, Pencil } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

export const ExperienceAndAchievements: React.FC = () => {
  const { data, openEditorAt } = usePortfolio();

  return (
    <>
      {/* Achievements & Credentials */}
      <section
        id="achievements"
        className="py-16 lg:py-24 bg-white dark:bg-[#0A1322] border-b border-[#DFE4EB] dark:border-[#1F2E46]"
      >
        <div className="max-w-[1180px] mx-auto px-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end mb-12">
            <div>
              <div className="eyebrow-bar text-[#B0873A] dark:text-[#D4AD62] mb-3">
                Milestones &amp; Credentials
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B1A30] dark:text-[#EEF3FA]">
                Achievements &amp; Certifications
              </h2>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 md:justify-self-end">
              <p className="text-sm text-[#5B687A] dark:text-[#96A3B6] max-w-md">
                Verified academic milestones and project progress, alongside reserved slots for upcoming certificates.
              </p>
              <button
                type="button"
                onClick={() => openEditorAt('achievements')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border border-[#DFE4EB] dark:border-[#1F2E46] text-xs font-semibold text-[#0B1A30] dark:text-[#EEF3FA] hover:border-[#C9D1DC] transition-colors shrink-0 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Manage</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {data.achievements.map((item) => (
              <div
                key={item.id}
                className={`p-6 sm:p-7 rounded-[14px] border ${
                  item.isPlaceholder
                    ? 'border-dashed border-[#C9D1DC] dark:border-[#2B3D5A] bg-[#F4F6F9]/60 dark:bg-[#0F1B2E]/50'
                    : 'border-[#DFE4EB] dark:border-[#1F2E46] bg-white dark:bg-[#0A1322]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5B687A] dark:text-[#96A3B6]">
                  <span className="font-semibold text-[#173DA3] dark:text-[#A9C0FF]">
                    {item.category}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    {item.verified ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span>Verified</span>
                      </>
                    ) : (
                      <>
                        <Award className="w-3.5 h-3.5 text-[#8A95A5]" />
                        <span>Placeholder Slot</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span>{item.date}</span>
                  </span>
                </div>

                <h3 className="font-display text-lg font-bold text-[#0B1A30] dark:text-[#EEF3FA] mt-3">
                  {item.title}
                </h3>

                <p className="text-xs font-medium text-[#5B687A] dark:text-[#96A3B6] mt-1">
                  {item.issuer}
                </p>

                <p className="text-sm text-[#2A3648] dark:text-[#C9D3E1] mt-3 leading-relaxed">
                  {item.description}
                </p>

                {item.credentialUrl && (
                  <a
                    href={item.credentialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#173DA3] dark:text-[#A9C0FF] mt-4 hover:underline"
                  >
                    <span>Verify credential</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Chronological Development Log (styled like drimranjavaid.com's .pub-list) */}
      <section
        id="experience"
        className="py-16 lg:py-24 bg-[#F4F6F9] dark:bg-[#0F1B2E] border-b border-[#DFE4EB] dark:border-[#1F2E46]"
      >
        <div className="max-w-[1180px] mx-auto px-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end mb-10">
            <div>
              <div className="eyebrow-bar text-[#B0873A] dark:text-[#D4AD62] mb-3">
                Development Log
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B1A30] dark:text-[#EEF3FA]">
                Academic Projects &amp; Practical Focus
              </h2>
            </div>
            <p className="text-sm text-[#5B687A] dark:text-[#96A3B6] md:justify-self-end max-w-md">
              An honest record of independent software design, mathematical research, and hands-on technical experimentation.
            </p>
          </div>

          <ul className="divide-y divide-[#DFE4EB] dark:divide-[#1F2E46] border-y border-[#DFE4EB] dark:border-[#1F2E46]">
            {data.timeline.map((item) => (
              <li
                key={item.id}
                className="py-6 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-8 items-start"
              >
                <div className="md:col-span-3">
                  <p className="font-display text-sm font-bold text-[#173DA3] dark:text-[#A9C0FF]">
                    {item.type}
                  </p>
                  <p className="text-xs text-[#5B687A] dark:text-[#96A3B6] mt-0.5">
                    {item.period} · {item.context}
                  </p>
                </div>

                <div className="md:col-span-9">
                  <h3 className="font-display text-base sm:text-lg font-bold text-[#0B1A30] dark:text-[#EEF3FA]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#2A3648] dark:text-[#C9D3E1] mt-1.5 leading-relaxed">
                    {item.description}
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono text-[#5B687A] dark:text-[#96A3B6]">
                    {item.focusAreas.map((area, idx) => (
                      <React.Fragment key={area}>
                        <span>{area}</span>
                        {idx < item.focusAreas.length - 1 && <span aria-hidden="true">·</span>}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
};

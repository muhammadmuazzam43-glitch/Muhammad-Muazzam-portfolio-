import React from 'react';
import { Pencil } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

export const SkillsSection: React.FC = () => {
  const { data, openEditorAt } = usePortfolio();

  return (
    <section
      id="skills"
      className="py-16 lg:py-24 bg-white dark:bg-[#0A1322] border-b border-[#DFE4EB] dark:border-[#1F2E46]"
    >
      <div className="max-w-[1180px] mx-auto px-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end mb-12">
          <div>
            <div className="eyebrow-bar text-[#B0873A] dark:text-[#D4AD62] mb-3">
              Areas of Expertise
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B1A30] dark:text-[#EEF3FA]">
              Technical Skills &amp; Analytical Stack
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 md:justify-self-end">
            <p className="text-sm text-[#5B687A] dark:text-[#96A3B6] max-w-md">
              Disciplines and software tools studied and applied across mathematics, relational databases, BI, and machine learning.
            </p>
            <button
              type="button"
              onClick={() => openEditorAt('skills')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border border-[#DFE4EB] dark:border-[#1F2E46] text-xs font-semibold text-[#0B1A30] dark:text-[#EEF3FA] hover:border-[#C9D1DC] dark:hover:border-[#2B3D5A] transition-colors shrink-0 cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Edit Skills</span>
            </button>
          </div>
        </div>

        {/* Executive .grid.g3 Numbered Cards (matching drimranjavaid.com) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {data.skills.map((group, idx) => (
            <div
              key={group.id}
              className="p-6 sm:p-7 rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] hover:border-[#C9D1DC] dark:hover:border-[#2B3D5A] bg-white dark:bg-[#0A1322] transition-colors flex flex-col justify-between"
            >
              <div>
                <span className="block font-display text-xs font-extrabold tracking-[0.08em] text-[#173DA3] dark:text-[#A9C0FF] mb-4 tabular-nums">
                  0{idx + 1}
                </span>

                <h3 className="font-display text-lg font-bold text-[#0B1A30] dark:text-[#EEF3FA]">
                  {group.title}
                </h3>

                <p className="text-sm text-[#5B687A] dark:text-[#96A3B6] mt-2 leading-relaxed">
                  {group.description}
                </p>

                <ul className="mt-5 pt-4 border-t border-[#DFE4EB] dark:border-[#1F2E46] space-y-2">
                  {group.skills.map((skill) => (
                    <li
                      key={skill}
                      className="text-sm font-medium text-[#0B1A30] dark:text-[#EEF3FA] flex items-center justify-between py-1"
                    >
                      <span>{skill}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

import React from 'react';
import { GraduationCap, Pencil } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

export const EducationSection: React.FC = () => {
  const { data, openEditorAt } = usePortfolio();
  const { education } = data;

  return (
    <section
      id="education"
      className="py-16 lg:py-24 bg-[#F4F6F9] dark:bg-[#0F1B2E] border-b border-[#DFE4EB] dark:border-[#1F2E46]"
    >
      <div className="max-w-[1180px] mx-auto px-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end mb-12">
          <div>
            <div className="eyebrow-bar text-[#B0873A] dark:text-[#D4AD62] mb-3">
              Academic Foundation
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B1A30] dark:text-[#EEF3FA]">
              Education &amp; Mathematical Training
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 md:justify-self-end">
            <p className="text-sm text-[#5B687A] dark:text-[#96A3B6] max-w-md">
              Undergraduate study in Pure and Applied Mathematics at CASPAM, Bahauddin Zakariya University.
            </p>
            <button
              type="button"
              onClick={() => openEditorAt('education')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-white dark:bg-[#0A1322] text-xs font-semibold text-[#0B1A30] dark:text-[#EEF3FA] hover:border-[#C9D1DC] transition-colors shrink-0 cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Edit Coursework</span>
            </button>
          </div>
        </div>

        <div className="rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-white dark:bg-[#0A1322] p-6 sm:p-8 shadow-[0_1px_2px_rgba(11,26,48,0.04)]">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-6 border-b border-[#DFE4EB] dark:border-[#1F2E46]">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-[10px] bg-[#E8EEFC] dark:bg-[#16264A] border border-[#DFE4EB] dark:border-[#2B3D5A] flex items-center justify-center shrink-0">
                <GraduationCap className="w-5 h-5 text-[#173DA3] dark:text-[#A9C0FF]" />
              </div>
              <div>
                <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#0B1A30] dark:text-[#EEF3FA]">
                  {education.degree}
                </h3>
                <p className="text-base font-semibold text-[#2A3648] dark:text-[#C9D3E1] mt-0.5">
                  {education.institution}
                </p>
                <p className="text-sm text-[#5B687A] dark:text-[#96A3B6] mt-0.5">
                  {education.department} · {education.location}
                </p>
              </div>
            </div>

            <div className="md:text-right">
              <p className="text-xs text-[#8A95A5] dark:text-[#6F7C90]">Program Status</p>
              <p className="text-sm font-bold text-[#0B1A30] dark:text-[#EEF3FA] mt-0.5">
                {education.period}
              </p>
              <p className="text-xs font-mono text-[#173DA3] dark:text-[#A9C0FF] mt-1">
                {education.semester}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6">
            <div>
              <h4 className="font-display text-sm font-bold uppercase tracking-wider text-[#173DA3] dark:text-[#A9C0FF] mb-3">
                Relevant Coursework
              </h4>
              <ul className="divide-y divide-[#DFE4EB] dark:divide-[#1F2E46]">
                {education.relevantCoursework.map((course) => (
                  <li
                    key={course}
                    className="text-sm font-medium text-[#0B1A30] dark:text-[#EEF3FA] py-2.5"
                  >
                    {course}
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-6">
              <div>
                <h4 className="font-display text-sm font-bold uppercase tracking-wider text-[#173DA3] dark:text-[#A9C0FF] mb-3">
                  Academic Projects
                </h4>
                <ul className="space-y-2">
                  {education.academicProjects.map((proj) => (
                    <li key={proj} className="text-sm text-[#2A3648] dark:text-[#C9D3E1]">
                      · {proj}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-display text-sm font-bold uppercase tracking-wider text-[#173DA3] dark:text-[#A9C0FF] mb-3">
                  Research Interests
                </h4>
                <ul className="space-y-2">
                  {education.researchInterests.map((interest) => (
                    <li key={interest} className="text-sm text-[#2A3648] dark:text-[#C9D3E1]">
                      · {interest}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-display text-sm font-bold uppercase tracking-wider text-[#173DA3] dark:text-[#A9C0FF] mb-3">
                  Academic Milestones
                </h4>
                <ul className="space-y-2">
                  {education.academicAchievements.map((ach) => (
                    <li key={ach} className="text-sm text-[#2A3648] dark:text-[#C9D3E1]">
                      · {ach}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

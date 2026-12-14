import React from 'react';
import { Pencil } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

export const AboutSection: React.FC = () => {
  const { data, openEditorAt } = usePortfolio();
  const { profile } = data;

  return (
    <section
      id="about"
      className="py-16 lg:py-24 bg-[#F4F6F9] dark:bg-[#0F1B2E] border-b border-[#DFE4EB] dark:border-[#1F2E46]"
    >
      <div className="max-w-[1180px] mx-auto px-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-32">
            <div>
              <div className="eyebrow-bar text-[#B0873A] dark:text-[#D4AD62] mb-3">
                Biography &amp; Vision
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B1A30] dark:text-[#EEF3FA]">
                About Me
              </h2>
            </div>

            <div className="p-6 rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-white dark:bg-[#0A1322] shadow-[0_1px_2px_rgba(11,26,48,0.04)]">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#173DA3] dark:text-[#A9C0FF]">
                Career Vision
              </p>
              <p className="font-serif-editorial italic mt-2.5 text-base text-[#0B1A30] dark:text-[#EEF3FA] leading-relaxed">
                “{profile.careerVision}”
              </p>
            </div>

            <button
              type="button"
              onClick={() => openEditorAt('about')}
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#173DA3] dark:text-[#A9C0FF] hover:underline cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Edit About Story</span>
            </button>
          </div>

          <div className="lg:col-span-8 space-y-5">
            {profile.aboutParagraphs.map((paragraph, index) => (
              <p
                key={index}
                className={`leading-[1.78] ${
                  index === 0
                    ? 'text-lg text-[#0B1A30] dark:text-[#EEF3FA] font-medium'
                    : 'text-base text-[#2A3648] dark:text-[#C9D3E1]'
                }`}
              >
                {paragraph}
              </p>
            ))}

            <div className="pt-8 mt-8 border-t border-[#DFE4EB] dark:border-[#1F2E46] grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="p-5 rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-white dark:bg-[#0A1322]">
                <span className="font-display text-xs font-extrabold tracking-[0.08em] text-[#173DA3] dark:text-[#A9C0FF]">
                  01 · RIGOUR
                </span>
                <h3 className="font-display text-sm font-bold text-[#0B1A30] dark:text-[#EEF3FA] mt-2">
                  Mathematical Foundations
                </h3>
                <p className="text-xs text-[#5B687A] dark:text-[#96A3B6] mt-1.5 leading-relaxed">
                  First-principles reasoning and structured problem decomposition
                </p>
              </div>
              <div className="p-5 rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-white dark:bg-[#0A1322]">
                <span className="font-display text-xs font-extrabold tracking-[0.08em] text-[#173DA3] dark:text-[#A9C0FF]">
                  02 · SYSTEMS
                </span>
                <h3 className="font-display text-sm font-bold text-[#0B1A30] dark:text-[#EEF3FA] mt-2">
                  Relational Architecture
                </h3>
                <p className="text-xs text-[#5B687A] dark:text-[#96A3B6] mt-1.5 leading-relaxed">
                  Normalized PostgreSQL schemas, integrity constraints, and operational logic
                </p>
              </div>
              <div className="p-5 rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-white dark:bg-[#0A1322]">
                <span className="font-display text-xs font-extrabold tracking-[0.08em] text-[#173DA3] dark:text-[#A9C0FF]">
                  03 · PRACTICE
                </span>
                <h3 className="font-display text-sm font-bold text-[#0B1A30] dark:text-[#EEF3FA] mt-2">
                  Continuous Learning
                </h3>
                <p className="text-xs text-[#5B687A] dark:text-[#96A3B6] mt-1.5 leading-relaxed">
                  Bridging academic mathematics with analytics, BI, and machine learning
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

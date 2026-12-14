import React from 'react';
import { usePortfolio } from '../context/PortfolioContext';

export const GoalsSection: React.FC = () => {
  const { data } = usePortfolio();
  const { profile } = data;

  return (
    <section
      id="goals"
      className="py-16 lg:py-24 bg-white dark:bg-[#0A1322] border-b border-[#DFE4EB] dark:border-[#1F2E46]"
    >
      <div className="max-w-[1180px] mx-auto px-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-4 space-y-4">
            <div className="eyebrow-bar text-[#B0873A] dark:text-[#D4AD62]">
              Professional Trajectory
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B1A30] dark:text-[#EEF3FA]">
              {profile.goalsTitle}
            </h2>
            <p className="text-sm text-[#5B687A] dark:text-[#96A3B6] leading-relaxed">
              Connecting quantitative mathematical training with practical data science, artificial intelligence, and robust software engineering.
            </p>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {profile.goals.map((goal, idx) => (
              <div
                key={idx}
                className="p-5 rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-[#F4F6F9] dark:bg-[#0F1B2E] flex items-start gap-4"
              >
                <span className="font-display text-sm font-extrabold text-[#173DA3] dark:text-[#A9C0FF] tabular-nums shrink-0">
                  0{idx + 1}
                </span>
                <p className="text-sm font-medium text-[#0B1A30] dark:text-[#EEF3FA] leading-relaxed">
                  {goal}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

import React from 'react';
import { ArrowLeft, Compass } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

export const NotFoundPage: React.FC = () => {
  const { navigate } = usePortfolio();

  return (
    <main className="min-h-[70vh] flex items-center justify-center px-6 py-20 bg-white dark:bg-[#0A1322]">
      <div className="max-w-lg w-full text-center space-y-5 p-8 rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-[#F4F6F9] dark:bg-[#0F1B2E]">
        <div className="eyebrow-bar justify-center text-[#B0873A] dark:text-[#D8B56F]">
          404 · Route Not Found
        </div>
        <h1 className="font-display text-3xl font-bold text-[#0B1A30] dark:text-[#EEF3FA]">
          This page could not be located.
        </h1>
        <p className="text-sm text-[#5B687A] dark:text-[#96A3B6] leading-relaxed">
          The URL you navigated to does not match an active section or project case study in this portfolio.
        </p>
        <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[10px] bg-[#0B1F3F] hover:bg-[#12305C] dark:bg-white dark:hover:bg-[#E9EEF6] text-white dark:text-[#0B1F3F] text-sm font-semibold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return Home</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/#projects')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[10px] border border-[#C9D1DC] dark:border-[#1F2E46] text-sm font-medium text-[#0B1A30] dark:text-[#EEF3FA] hover:border-[#1F4FD1] transition-colors cursor-pointer"
          >
            <Compass className="w-4 h-4 text-[#173DA3] dark:text-[#7EA2FF]" />
            <span>Explore Projects</span>
          </button>
        </div>
      </div>
    </main>
  );
};

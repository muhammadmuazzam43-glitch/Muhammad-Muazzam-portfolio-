import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

interface SpotlightSlide {
  id: string;
  kicker: string;
  titlePrefix: string;
  titleItalic: string;
  body: string;
  ctaLabel: string;
  target: string;
  visualCode: string[];
}

const SLIDES: SpotlightSlide[] = [
  {
    id: 'fmcg',
    kicker: 'FLAGSHIP DBMS ARCHITECTURE & LIVE PREVIEW',
    titlePrefix: 'From raw stock',
    titleItalic: 'to verified transactions.',
    body: 'A 3NF relational inventory website replacing fragmented spreadsheets with FOR UPDATE row locking, FEFO expiry queues, ledger reconciliation, and live restocking reports.',
    ctaLabel: 'Launch live DBMS website preview →',
    target: '/#dbms-preview',
    visualCode: [
      'products ──▶ product_batches (FEFO)',
      'SELECT ... FOR UPDATE (atomic lock)',
      'stock_movements (signed audit ledger)',
      'EXPLAIN ANALYZE ──▶ reorder alerts',
    ],
  },
  {
    id: 'eoq',
    kicker: 'MATHEMATICAL MODELLING',
    titlePrefix: 'Calculus meets',
    titleItalic: 'inventory cost.',
    body: 'Deriving optimal order quantities Q* = √(2DS / H) and stochastic safety stock rules to balance ordering frequency, holding cost, and demand variability.',
    ctaLabel: 'Open EOQ explorer →',
    target: '/projects/inventory-optimization-mathematical-modelling',
    visualCode: [
      'TC(Q) = (D / Q)·S + (Q / 2)·H',
      'd(TC)/dQ = 0  ⇒  Q* = √(2DS / H)',
      'Safety Stock = Z · σ_d · √L',
      'MATLAB & Python sensitivity runs',
    ],
  },
  {
    id: 'bi',
    kicker: 'DATA ANALYTICS & BI',
    titlePrefix: 'Structured metrics',
    titleItalic: 'without noise.',
    body: 'End-to-end Excel, Power Query, SQL, and Power BI reporting workflows built around clean grain definitions, inventory aging buckets, and SKU velocity tiers.',
    ctaLabel: 'View BI track →',
    target: '/projects/data-analytics-business-intelligence',
    visualCode: [
      'Power Query ──▶ Clean star schema',
      'SQL views ──▶ Expiry aging buckets',
      'ABC velocity ──▶ Class A / B / C',
      'Power BI ──▶ Variance dashboards',
    ],
  },
  {
    id: 'ml',
    kicker: 'MACHINE LEARNING',
    titlePrefix: 'Linear algebra',
    titleItalic: 'in predictive motion.',
    body: 'Hands-on exploration of least-squares regression, logistic classification boundaries, residual loss, and leak-free train/test validation in Python.',
    ctaLabel: 'Explore ML studies →',
    target: '/projects/machine-learning-explorations',
    visualCode: [
      'OLS Projection ──▶ Minimize MSE',
      'Logistic Boundary ──▶ P(y=1 | x)',
      'Feature Scaling & Correlation',
      'Strict Out-of-Sample Validation',
    ],
  },
];

export const HighlightsSpotlight: React.FC = () => {
  const { navigate } = usePortfolio();
  const [activeIndex, setActiveIndex] = useState(0);

  const active = SLIDES[activeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % SLIDES.length);
  };

  return (
    <section className="py-16 lg:py-20 bg-white dark:bg-[#0A1322] border-b border-[#DFE4EB] dark:border-[#1F2E46]">
      <div className="max-w-[1180px] mx-auto px-5">
        {/* Section Head (2-column executive pattern) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end mb-10">
          <div>
            <div className="eyebrow-bar text-[#B0873A] dark:text-[#D4AD62] mb-3">
              Highlights
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B1A30] dark:text-[#EEF3FA]">
              Mathematics, systems and analytics
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#5B687A] dark:text-[#96A3B6] md:justify-self-end max-w-md">
            Four focused workstreams showing how mathematical rigour turns raw data into structured software and business decisions.
          </p>
        </div>

        {/* Executive Dark Navy Spotlight Showcase Card */}
        <div className="relative rounded-[18px] overflow-hidden bg-[#0B1F3F] dark:bg-[#07101E] text-[#E9EEF6] border border-[#1E335A] shadow-[0_20px_50px_rgba(11,26,48,0.14)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(650px_360px_at_85%_15%,rgba(78,121,230,0.26),transparent_65%),radial-gradient(500px_320px_at_10%_90%,rgba(176,135,58,0.16),transparent_65%)]"
          />

          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-8 sm:p-12">
            <div className="lg:col-span-7 space-y-5">
              <span className="inline-block font-mono text-[11px] font-semibold tracking-[0.18em] uppercase text-[#D8B56F]">
                {active.kicker}
              </span>

              <h3 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-[1.12]">
                {active.titlePrefix}
                <br />
                <span className="font-serif-editorial italic font-normal text-[#D8B56F]">
                  {active.titleItalic}
                </span>
              </h3>

              <p className="text-sm sm:text-base text-[#C9D3E1] leading-relaxed max-w-xl">
                {active.body}
              </p>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => navigate(active.target)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[10px] bg-white hover:bg-[#E9EEF6] text-[#0B1F3F] text-sm font-semibold transition-colors cursor-pointer"
                >
                  {active.ctaLabel}
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-[14px] border border-white/15 bg-[#071329]/80 p-5 sm:p-6 space-y-3">
                <div className="flex items-center justify-between text-[11px] font-mono text-[#A9B7CC] pb-2 border-b border-white/10">
                  <span>STRUCTURAL PIPELINE</span>
                  <span className="text-[#D8B56F] tabular-nums">
                    0{activeIndex + 1} / 0{SLIDES.length}
                  </span>
                </div>
                <div className="space-y-2.5">
                  {active.visualCode.map((line, i) => (
                    <div
                      key={line}
                      className="flex items-center gap-3 px-3.5 py-2.5 rounded-lg bg-white/[0.04] border border-white/[0.08] font-mono text-xs text-[#E9EEF6]"
                    >
                      <span className="text-[#D8B56F] tabular-nums">0{i + 1}</span>
                      <span>{line}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Spotlight Footer Controls */}
          <div className="relative px-8 sm:px-12 py-4 border-t border-white/10 flex items-center justify-between gap-4 bg-black/15">
            <div className="flex items-center gap-2">
              {SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Show slide ${idx + 1}: ${s.kicker}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === activeIndex ? 'w-7 bg-[#D8B56F]' : 'w-2 bg-white/30 hover:bg-white/55'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous highlight"
                className="w-8 h-8 rounded-lg border border-white/20 hover:bg-white/10 text-white grid place-items-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next highlight"
                className="w-8 h-8 rounded-lg border border-white/20 hover:bg-white/10 text-white grid place-items-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

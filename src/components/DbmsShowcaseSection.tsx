import React from 'react';
import { ArrowUpRight, Database, Lock, ShieldCheck, TableProperties } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { DbmsCompetitionWorkbench } from './visuals/DbmsCompetitionWorkbench';

const METHODOLOGY_PILLARS = [
  {
    step: '01 · PROBLEM & INVARIANT',
    title: 'Balance-Reconciled Stock Ledger',
    icon: <Database className="w-4 h-4 text-[#173DA3] dark:text-[#7EA2FF]" />,
    body: 'Replaces error-prone retail spreadsheets with a strict database invariant: every stock change requires an authorized movement, and batch balances must equal SUM(quantity_delta).',
  },
  {
    step: '02 · USERS & RBAC',
    title: 'Least-Privilege Role Boundaries',
    icon: <ShieldCheck className="w-4 h-4 text-[#173DA3] dark:text-[#7EA2FF]" />,
    body: 'Separates operational privileges across Warehouse Clerk (IN receipts), POS Operator (OUT sales), Inventory Manager (audit), and Read-Only Report Viewer (write-blocked).',
  },
  {
    step: '03 · SCHEMA-FIRST 3NF',
    title: 'Seven Normalized Relational Tables',
    icon: <TableProperties className="w-4 h-4 text-[#173DA3] dark:text-[#7EA2FF]" />,
    body: 'Designed from conceptual ERD to 3NF before building the interface—eliminating update anomalies via primary keys, foreign keys, UNIQUE SKU rules, and CHECK constraints.',
  },
  {
    step: '04 · ATOMIC TRANSACTIONS',
    title: 'FOR UPDATE Locking & EXPLAIN Proof',
    icon: <Lock className="w-4 h-4 text-[#173DA3] dark:text-[#7EA2FF]" />,
    body: 'Concurrent sales serialize with row-level locks, execute atomic ROLLBACK on oversell attempts, and verify low-latency restock and FEFO expiry queries with EXPLAIN (ANALYZE, BUFFERS).',
  },
];

export const DbmsShowcaseSection: React.FC = () => {
  const { navigate } = usePortfolio();

  return (
    <section
      id="dbms-preview"
      className="py-16 lg:py-24 bg-[#EEF2F7] dark:bg-[#0B1526] border-b border-[#DFE4EB] dark:border-[#1F2E46]"
    >
      <div className="max-w-[1180px] mx-auto px-5 space-y-10">
        {/* Section Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-7">
            <div className="eyebrow-bar text-[#B0873A] dark:text-[#D4AD62] mb-3">
              COMP 351 · Database Systems Engineering &amp; Live Website Preview
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B1A30] dark:text-[#EEF3FA]">
              Database-Backed Inventory Website &amp; Design Defense
            </h2>
          </div>

          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-between gap-3">
            <p className="text-sm text-[#5B687A] dark:text-[#96A3B6] lg:text-right max-w-md">
              A live operational preview demonstrating how Muhammad Muazzam translates relational database theory into a reliable, constraint-enforced business website.
            </p>
            <button
              type="button"
              onClick={() => navigate('/projects/fmcg-inventory-intelligence')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[10px] bg-[#0B1F3F] hover:bg-[#142D57] dark:bg-[#1F4FD1] dark:hover:bg-[#173DA3] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Open Full Architecture Case Study</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 4 Engineering Pillars (Professional Behavior & DBMS Rigour) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {METHODOLOGY_PILLARS.map((pillar) => (
            <div
              key={pillar.step}
              className="p-5 rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-white dark:bg-[#0A1322] shadow-[0_1px_2px_rgba(11,26,48,0.04)]"
            >
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="font-mono text-[11px] font-bold tracking-[0.06em] text-[#173DA3] dark:text-[#A9C0FF]">
                  {pillar.step}
                </span>
                {pillar.icon}
              </div>
              <h3 className="font-display text-sm font-bold text-[#0B1A30] dark:text-[#EEF3FA]">
                {pillar.title}
              </h3>
              <p className="text-xs text-[#5B687A] dark:text-[#96A3B6] mt-1.5 leading-relaxed">
                {pillar.body}
              </p>
            </div>
          ))}
        </div>

        {/* Interactive 6-Tab DBMS Competition Workbench */}
        <DbmsCompetitionWorkbench
          initialTab="live-app"
          compactPreview
          onOpenFullStudio={() => navigate('/projects/fmcg-inventory-intelligence')}
        />
      </div>
    </section>
  );
};

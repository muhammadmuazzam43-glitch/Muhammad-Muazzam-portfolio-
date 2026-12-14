import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Database, Plus, Search } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { ProjectCategory } from '../types/portfolio';
import { EoqModelExplorer } from './visuals/EoqModelExplorer';
import { BiDashboardPreview } from './visuals/BiDashboardPreview';
import { MlDecisionExplorer } from './visuals/MlDecisionExplorer';

const CATEGORIES: ('All' | ProjectCategory)[] = [
  'All',
  'Systems & SQL',
  'Mathematics',
  'Analytics',
  'Machine Learning',
];

export const ProjectsSection: React.FC = () => {
  const { data, navigate, openEditorAt } = usePortfolio();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'All' | ProjectCategory>('All');
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return data.projects.filter((project) => {
      const matchesCat = activeCategory === 'All' || project.category === activeCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      const haystack = [
        project.title,
        project.subtitle,
        project.summary,
        project.category,
        ...project.technologies,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [data.projects, searchQuery, activeCategory]);

  return (
    <section
      id="projects"
      className="py-16 lg:py-24 bg-[#F4F6F9] dark:bg-[#0F1B2E] border-b border-[#DFE4EB] dark:border-[#1F2E46]"
    >
      <div className="max-w-[1180px] mx-auto px-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end mb-10">
          <div>
            <div className="eyebrow-bar text-[#B0873A] dark:text-[#D4AD62] mb-3">
              Selected &amp; Ongoing Work
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B1A30] dark:text-[#EEF3FA]">
              Featured Projects &amp; Case Studies
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 md:justify-self-end">
            <p className="text-sm text-[#5B687A] dark:text-[#96A3B6] max-w-md">
              Database systems, mathematical optimization models, business intelligence workflows, and machine learning studies.
            </p>
            <button
              type="button"
              onClick={() => openEditorAt('projects')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[10px] bg-[#1F4FD1] hover:bg-[#173DA3] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Manage Projects</span>
            </button>
          </div>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-9">
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-[10px] bg-white dark:bg-[#0A1322] border border-[#DFE4EB] dark:border-[#1F2E46]">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-3.5 py-1.5 rounded-[7px] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-[#0B1F3F] dark:bg-[#1F4FD1] text-white'
                    : 'text-[#5B687A] dark:text-[#96A3B6] hover:text-[#0B1A30] dark:hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#8A95A5] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects or tools..."
              aria-label="Search projects"
              className="w-full pl-9 pr-3 py-2 rounded-[10px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-white dark:bg-[#0A1322] text-sm text-[#0B1A30] dark:text-[#EEF3FA] placeholder:text-[#8A95A5] focus:outline-none focus:border-[#1F4FD1]"
            />
          </div>
        </div>

        {filteredProjects.length === 0 ? (
          <div className="p-12 text-center rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-white dark:bg-[#0A1322]">
            <p className="text-base font-medium text-[#0B1A30] dark:text-[#EEF3FA]">
              No projects matched “{searchQuery}”.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('All');
              }}
              className="mt-3 text-sm font-semibold text-[#173DA3] dark:text-[#A9C0FF] hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredProjects.map((project, index) => {
              const isFlagship = index === 0 && activeCategory === 'All' && !searchQuery;
              return (
                <article
                  key={project.id}
                  className={`rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] hover:border-[#C9D1DC] dark:hover:border-[#2B3D5A] bg-white dark:bg-[#0A1322] overflow-hidden flex flex-col justify-between transition-all hover:shadow-[0_1px_2px_rgba(11,26,48,0.05),0_8px_24px_rgba(11,26,48,0.06)] ${
                    isFlagship ? 'lg:col-span-2' : ''
                  }`}
                >
                  <div className={`grid grid-cols-1 ${isFlagship ? 'lg:grid-cols-12' : ''} gap-0`}>
                    <div
                      className={`${
                        isFlagship ? 'lg:col-span-6' : ''
                      } bg-[#F4F6F9] dark:bg-[#07101E] border-b ${
                        isFlagship ? 'lg:border-b-0 lg:border-r' : ''
                      } border-[#DFE4EB] dark:border-[#1F2E46] p-4 flex items-center justify-center`}
                    >
                      {project.heroImageUrl && !brokenImages[project.id] ? (
                        <img
                          src={project.heroImageUrl}
                          alt={project.title}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setBrokenImages((prev) => ({ ...prev, [project.id]: true }))
                          }
                          className="w-full h-full max-h-80 object-cover rounded-[10px] border border-[#DFE4EB] dark:border-[#1F2E46]"
                        />
                      ) : project.visualType === 'eoq' ? (
                        <div className="w-full">
                          <EoqModelExplorer compact />
                        </div>
                      ) : project.visualType === 'bi' ? (
                        <div className="w-full">
                          <BiDashboardPreview compact />
                        </div>
                      ) : project.visualType === 'ml' ? (
                        <div className="w-full">
                          <MlDecisionExplorer compact />
                        </div>
                      ) : (
                        <div className="w-full h-56 rounded-[10px] bg-gradient-to-br from-[#0B1F3F] to-[#12305C] border border-white/10 flex flex-col items-center justify-center p-6 text-center">
                          <span className="font-mono text-xs text-[#D8B56F]">
                            Project {project.number}
                          </span>
                          <p className="font-display text-lg font-bold text-white mt-2">
                            {project.title}
                          </p>
                        </div>
                      )}
                    </div>

                    <div
                      className={`${
                        isFlagship ? 'lg:col-span-6' : ''
                      } p-6 sm:p-8 flex flex-col justify-between`}
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#5B687A] dark:text-[#96A3B6]">
                          <span className="font-display font-extrabold text-[#173DA3] dark:text-[#A9C0FF] tracking-wide">
                            PROJECT {project.number}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{project.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{project.statusLabel}</span>
                        </div>

                        <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0B1A30] dark:text-[#EEF3FA] mt-3 leading-snug">
                          {project.title}
                        </h3>

                        <p className="text-sm sm:text-[15px] text-[#2A3648] dark:text-[#C9D3E1] mt-3 leading-relaxed">
                          {project.summary}
                        </p>

                        <div className="mt-5 pt-4 border-t border-[#DFE4EB] dark:border-[#1F2E46] flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#5B687A] dark:text-[#96A3B6]">
                          {project.technologies.map((tech, tIdx) => (
                            <React.Fragment key={tech}>
                              <span className="font-mono text-[#0B1A30] dark:text-[#EEF3FA]">
                                {tech}
                              </span>
                              {tIdx < project.technologies.length - 1 && (
                                <span aria-hidden="true">/</span>
                              )}
                            </React.Fragment>
                          ))}
                        </div>
                      </div>

                      <div className="mt-6 pt-3 flex flex-wrap items-center gap-4">
                        <button
                          type="button"
                          onClick={() => navigate(`/projects/${project.slug}`)}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#173DA3] dark:text-[#A9C0FF] hover:underline cursor-pointer"
                        >
                          <span>View full case study</span>
                          <ArrowUpRight className="w-4 h-4" />
                        </button>
                        {project.visualType === 'fmcg' && (
                          <button
                            type="button"
                            onClick={() => navigate('/#dbms-preview')}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[9px] bg-[#0B1F3F] hover:bg-[#142D57] dark:bg-[#1F4FD1] dark:hover:bg-[#173DA3] text-white text-xs font-semibold transition-colors cursor-pointer"
                          >
                            <Database className="w-3.5 h-3.5" />
                            <span>Launch Live DBMS Preview</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

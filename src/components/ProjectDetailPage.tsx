import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  ExternalLink,
  Github,
  Pencil,
  X,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { ProjectItem, ProjectScreenshot } from '../types/portfolio';
import { FmcgSchemaAndPreview } from './visuals/FmcgSchemaAndPreview';
import { DbmsCompetitionWorkbench } from './visuals/DbmsCompetitionWorkbench';
import { EoqModelExplorer } from './visuals/EoqModelExplorer';
import { BiDashboardPreview } from './visuals/BiDashboardPreview';
import { MlDecisionExplorer } from './visuals/MlDecisionExplorer';

interface ProjectDetailPageProps {
  project: ProjectItem;
}

export const ProjectDetailPage: React.FC<ProjectDetailPageProps> = ({ project }) => {
  const { navigate, openEditorAt } = usePortfolio();
  const [lightboxShot, setLightboxShot] = useState<ProjectScreenshot | null>(null);
  const [heroError, setHeroError] = useState(false);

  const implementedFeatures =
    project.featureMatrix?.filter((f) => f.status === 'Implemented') || [];
  const plannedFeatures =
    project.featureMatrix?.filter((f) => f.status === 'Planned') || [];

  return (
    <main className="bg-white dark:bg-[#0A1322]">
      {/* Inner Page Hero Banner (matching drimranjavaid.com .page-hero) */}
      <section className="relative overflow-hidden bg-[#0B1F3F] dark:bg-[#07101E] text-[#E9EEF6] py-14 lg:py-16 border-b border-white/10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(700px_360px_at_90%_-20%,rgba(78,121,230,0.25),transparent_60%)]"
        />
        <div className="relative max-w-[1180px] mx-auto px-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-[#A9B7CC]">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Home
              </button>
              <span aria-hidden="true">/</span>
              <button
                type="button"
                onClick={() => navigate('/#projects')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Projects
              </button>
              <span aria-hidden="true">/</span>
              <span className="text-[#D8B56F]">Project {project.number}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => navigate('/#projects')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border border-white/25 hover:bg-white/10 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All Projects</span>
              </button>
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border border-white/25 hover:bg-white/10 text-xs font-semibold text-white transition-colors"
                >
                  <Github className="w-3.5 h-3.5" />
                  <span>Repository</span>
                </a>
              )}
              {project.liveDemoUrl && (
                <a
                  href={project.liveDemoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border border-white/25 hover:bg-white/10 text-xs font-semibold text-white transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Live Link</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => openEditorAt('projects')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-white hover:bg-[#E9EEF6] text-[#0B1F3F] text-xs font-semibold transition-colors cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit Project</span>
              </button>
            </div>
          </div>

          <div className="eyebrow-bar text-[#D8B56F]">
            Project {project.number} · {project.category}
          </div>

          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight max-w-4xl">
            {project.title}
          </h1>

          <p className="text-base sm:text-lg text-[#A9B7CC] max-w-3xl">
            {project.subtitle} · {project.statusLabel}
          </p>

          <div className="pt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#A9B7CC]">
            <span className="font-semibold text-white">Technologies:</span>
            {project.technologies.map((tech, idx) => (
              <React.Fragment key={tech}>
                <span className="font-mono text-[#D8B56F]">{tech}</span>
                {idx < project.technologies.length - 1 && <span aria-hidden="true">/</span>}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-[1180px] mx-auto px-5 py-12 lg:py-16 space-y-14">

        {/* Project Overview + Primary Visual */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="eyebrow-bar text-[#B0873A] dark:text-[#D8B56F]">
              Overview
            </div>
            <h2 className="font-display text-2xl font-bold text-[#0B1A30] dark:text-[#EEF3FA]">
              Project Overview
            </h2>
            <p className="text-base text-[#2A3648] dark:text-[#C9D3E1] leading-relaxed">
              {project.overview}
            </p>
          </div>

          <div className="lg:col-span-7">
            {project.heroImageUrl && !heroError ? (
              <figure className="rounded-[14px] overflow-hidden border border-[#DFE4EB] dark:border-[#1F2E46] bg-[#F4F6F9] dark:bg-[#0F1B2E]">
                <img
                  src={project.heroImageUrl}
                  alt={project.title}
                  referrerPolicy="no-referrer"
                  onError={() => setHeroError(true)}
                  className="w-full h-auto object-cover"
                />
                <figcaption className="px-4 py-3 text-xs text-[#5B687A] dark:text-[#96A3B6] border-t border-[#DFE4EB] dark:border-[#1F2E46]">
                  System &amp; Conceptual Architecture Overview — {project.title}
                </figcaption>
              </figure>
            ) : project.visualType === 'eoq' ? (
              <EoqModelExplorer />
            ) : project.visualType === 'bi' ? (
              <BiDashboardPreview />
            ) : project.visualType === 'ml' ? (
              <MlDecisionExplorer />
            ) : null}
          </div>
        </section>

        {/* Interactive Visual Explorer for non-hero cases if needed */}
        {project.visualType === 'fmcg' && project.problemAreas && project.coreModules && (
          <>
            {/* Problem Areas & Core Modules */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-10 border-t border-[#DFE4EB] dark:border-[#1F2E46]">
              <div className="p-6 rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-[#F4F6F9] dark:bg-[#0F1B2E]">
                <div className="eyebrow-bar text-[#B0873A] dark:text-[#D8B56F]">
                  Domain Challenges Addressed
                </div>
                <h2 className="font-display text-xl font-bold text-[#0B1A30] dark:text-[#EEF3FA] mt-2 mb-4">
                  FMCG Problem Areas
                </h2>
                <ul className="space-y-2.5">
                  {project.problemAreas.map((area, idx) => (
                    <li
                      key={area}
                      className="flex items-start gap-3 text-sm text-[#2A3648] dark:text-[#C9D3E1]"
                    >
                      <span className="font-mono text-xs text-[#173DA3] dark:text-[#7EA2FF] mt-0.5 tabular-nums">
                        0{idx + 1}
                      </span>
                      <span>{area}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-6 rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-[#F4F6F9] dark:bg-[#0F1B2E]">
                <div className="eyebrow-bar text-[#B0873A] dark:text-[#D8B56F]">
                  Modular Software Scope
                </div>
                <h2 className="font-display text-xl font-bold text-[#0B1A30] dark:text-[#EEF3FA] mt-2 mb-4">
                  Core System Modules
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {project.coreModules.map((mod, idx) => (
                    <div
                      key={mod}
                      className="p-3 rounded-[10px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-white dark:bg-[#0A1322]"
                    >
                      <span className="font-mono text-[11px] text-[#5B687A] dark:text-[#96A3B6] tabular-nums">
                        Module 0{idx + 1}
                      </span>
                      <p className="text-sm font-semibold text-[#0B1A30] dark:text-[#EEF3FA] mt-0.5">
                        {mod}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* System Architecture Layers */}
            {project.architectureLayers && (
              <section className="pt-10 border-t border-[#DFE4EB] dark:border-[#1F2E46]">
                <div className="mb-6">
                  <div className="eyebrow-bar text-[#B0873A] dark:text-[#D8B56F]">
                    System Architecture
                  </div>
                  <h2 className="font-display text-2xl font-bold text-[#0B1A30] dark:text-[#EEF3FA] mt-2">
                    Layered Software &amp; Data Architecture
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                  {project.architectureLayers.map((layer, idx) => (
                    <div
                      key={layer.layer}
                      className="p-5 rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-[#F4F6F9] dark:bg-[#0F1B2E]"
                    >
                      <span className="font-mono text-xs text-[#173DA3] dark:text-[#7EA2FF] tabular-nums">
                        Layer 0{idx + 1}
                      </span>
                      <h3 className="font-display text-base font-bold text-[#0B1A30] dark:text-[#EEF3FA] mt-1">
                        {layer.layer}
                      </h3>
                      <p className="text-xs font-medium text-[#5B687A] dark:text-[#96A3B6] mt-1">
                        {layer.component}
                      </p>
                      <p className="text-sm text-[#2A3648] dark:text-[#C9D3E1] mt-3 leading-relaxed">
                        {layer.responsibility}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Interactive COMP 351 Live DBMS Website Preview & Studios */}
            <section className="pt-10 border-t border-[#DFE4EB] dark:border-[#1F2E46]">
              <div className="mb-6">
                <div className="eyebrow-bar text-[#B0873A] dark:text-[#D8B56F]">
                  Live Interactive Website &amp; Database Workbench
                </div>
                <h2 className="font-display text-2xl font-bold text-[#0B1A30] dark:text-[#EEF3FA] mt-2">
                  Working System Preview, ER Explorer, SQL &amp; Concurrency Labs
                </h2>
                <p className="text-sm text-[#5B687A] dark:text-[#96A3B6] mt-1 max-w-3xl">
                  Test live atomic sales, supplier receipts, oversell rollback protection, normalized 3NF tables, EXPLAIN (ANALYZE, BUFFERS) plans, attribute closure, and the 4-step presentation walkthrough directly below.
                </p>
              </div>
              <DbmsCompetitionWorkbench initialTab="live-app" />
            </section>

            {/* Database Design & ER Schema Explorer + Dashboard Interface Preview */}
            {project.databaseTables && (
              <section className="pt-10 border-t border-[#DFE4EB] dark:border-[#1F2E46]">
                <div className="mb-6">
                  <div className="eyebrow-bar text-[#B0873A] dark:text-[#D8B56F]">
                    Database Design &amp; Interface Structure
                  </div>
                  <h2 className="font-display text-2xl font-bold text-[#0B1A30] dark:text-[#EEF3FA] mt-2">
                    PostgreSQL Schema, ER Relationships &amp; Dashboard View
                  </h2>
                </div>
                <FmcgSchemaAndPreview tables={project.databaseTables} />
              </section>
            )}

            {/* Implemented vs Planned Features (Strictly Separated) */}
            {project.featureMatrix && (
              <section className="pt-10 border-t border-[#DFE4EB] dark:border-[#1F2E46]">
                <div className="mb-6">
                  <div className="eyebrow-bar text-[#B0873A] dark:text-[#D8B56F]">
                    Transparent Engineering Roadmap
                  </div>
                  <h2 className="font-display text-2xl font-bold text-[#0B1A30] dark:text-[#EEF3FA] mt-2">
                    Implemented vs. Planned Features
                  </h2>
                  <p className="text-sm text-[#5B687A] dark:text-[#96A3B6] mt-1">
                    Clear distinction between components already built/designed and modules scheduled for future development.
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="p-6 rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-[#F4F6F9] dark:bg-[#0F1B2E]">
                    <div className="flex items-center gap-2 pb-3 mb-4 border-b border-[#DFE4EB] dark:border-[#1F2E46]">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <h3 className="font-display text-base font-bold text-[#0B1A30] dark:text-[#EEF3FA]">
                        Implemented Features ({implementedFeatures.length})
                      </h3>
                    </div>
                    <div className="space-y-4">
                      {implementedFeatures.map((feat) => (
                        <div key={feat.name}>
                          <p className="text-sm font-semibold text-[#0B1A30] dark:text-[#EEF3FA]">
                            {feat.name}
                          </p>
                          <p className="text-xs text-[#173DA3] dark:text-[#7EA2FF] mt-0.5">
                            {feat.module}
                          </p>
                          <p className="text-xs text-[#2A3648] dark:text-[#C9D3E1] mt-1 leading-relaxed">
                            {feat.notes}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-6 rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-[#F4F6F9] dark:bg-[#0F1B2E]">
                    <div className="flex items-center gap-2 pb-3 mb-4 border-b border-[#DFE4EB] dark:border-[#1F2E46]">
                      <Clock className="w-4 h-4 text-[#1F4FD1] dark:text-[#7EA2FF]" />
                      <h3 className="font-display text-base font-bold text-[#0B1A30] dark:text-[#EEF3FA]">
                        Planned Features ({plannedFeatures.length})
                      </h3>
                    </div>
                    <div className="space-y-4">
                      {plannedFeatures.map((feat) => (
                        <div key={feat.name}>
                          <p className="text-sm font-semibold text-[#0B1A30] dark:text-[#EEF3FA]">
                            {feat.name}
                          </p>
                          <p className="text-xs text-[#5B687A] dark:text-[#96A3B6] mt-0.5">
                            {feat.module} · Planned Milestone
                          </p>
                          <p className="text-xs text-[#2A3648] dark:text-[#C9D3E1] mt-1 leading-relaxed">
                            {feat.notes}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            )}
          </>
        )}

        {/* Methodology Steps for Modelling / BI / ML / Custom Projects */}
        {project.methodologySteps && project.methodologySteps.length > 0 && (
          <section className="pt-10 border-t border-[#DFE4EB] dark:border-[#1F2E46]">
            <div className="eyebrow-bar text-[#B0873A] dark:text-[#D8B56F]">
              Methodology
            </div>
            <h2 className="font-display text-2xl font-bold text-[#0B1A30] dark:text-[#EEF3FA] mt-2 mb-6">
              Analytical &amp; Technical Methodology
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {project.methodologySteps.map((step, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-[#F4F6F9] dark:bg-[#0F1B2E]"
                >
                  <span className="font-mono text-xs text-[#173DA3] dark:text-[#7EA2FF] tabular-nums">
                    Step 0{idx + 1}
                  </span>
                  <p className="text-sm text-[#2A3648] dark:text-[#C9D3E1] mt-2 leading-relaxed">
                    {step}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Learning Outcomes */}
        <section className="pt-10 border-t border-[#DFE4EB] dark:border-[#1F2E46]">
          <div className="eyebrow-bar text-[#B0873A] dark:text-[#D8B56F]">
            Outcomes
          </div>
          <h2 className="font-display text-2xl font-bold text-[#0B1A30] dark:text-[#EEF3FA] mt-2 mb-5">
            My Learning Outcomes
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {project.learningOutcomes.map((outcome, idx) => (
              <div
                key={idx}
                className="p-4 rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-[#F4F6F9] dark:bg-[#0F1B2E] flex items-start gap-3"
              >
                <span className="font-mono text-xs text-[#173DA3] dark:text-[#7EA2FF] mt-0.5 tabular-nums">
                  0{idx + 1}
                </span>
                <p className="text-sm text-[#2A3648] dark:text-[#C9D3E1] leading-relaxed">
                  {outcome}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Project Screenshots Gallery */}
        {project.screenshots.length > 0 && (
          <section className="pt-10 border-t border-[#DFE4EB] dark:border-[#1F2E46]">
            <div className="flex items-center justify-between gap-4 mb-6">
              <div>
                <div className="eyebrow-bar text-[#B0873A] dark:text-[#D8B56F]">
                  Visual Documentation
                </div>
                <h2 className="font-display text-2xl font-bold text-[#0B1A30] dark:text-[#EEF3FA] mt-2">
                  Project Screenshots &amp; Diagrams
                </h2>
              </div>
              <button
                type="button"
                onClick={() => openEditorAt('projects')}
                className="text-xs font-semibold text-[#173DA3] dark:text-[#7EA2FF] hover:underline cursor-pointer"
              >
                Upload / Edit Screenshots
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {project.screenshots.map((shot) => (
                <button
                  key={shot.id}
                  type="button"
                  onClick={() => setLightboxShot(shot)}
                  className="text-left rounded-[14px] overflow-hidden border border-[#DFE4EB] dark:border-[#1F2E46] bg-[#F4F6F9] dark:bg-[#0F1B2E] hover:border-[#1F4FD1] dark:hover:border-[#7EA2FF] transition-colors cursor-pointer"
                >
                  <img
                    src={shot.imageUrl}
                    alt={shot.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-56 object-cover"
                  />
                  <div className="p-4">
                    <p className="text-sm font-semibold text-[#0B1A30] dark:text-[#EEF3FA]">
                      {shot.title}
                    </p>
                    <p className="text-xs text-[#5B687A] dark:text-[#96A3B6] mt-1">
                      {shot.caption}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Lightbox Modal */}
      {lightboxShot && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setLightboxShot(null)}
          role="dialog"
          aria-modal="true"
          aria-label={lightboxShot.title}
        >
          <div
            className="max-w-5xl w-full bg-[#0F1B2E] border border-[#1F2E46] rounded-[14px] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#1F2E46]">
              <div>
                <p className="text-sm font-semibold text-white">{lightboxShot.title}</p>
                <p className="text-xs text-[#96A3B6]">{lightboxShot.caption}</p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxShot(null)}
                className="p-2 rounded-[10px] text-[#C9D3E1] hover:text-white hover:bg-white/10 cursor-pointer"
                aria-label="Close image viewer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 bg-[#0A1322] flex justify-center">
              <img
                src={lightboxShot.imageUrl}
                alt={lightboxShot.title}
                referrerPolicy="no-referrer"
                className="max-h-[75vh] w-auto object-contain rounded-[10px]"
              />
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

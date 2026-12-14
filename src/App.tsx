import React from 'react';
import { PortfolioProvider, usePortfolio } from './context/PortfolioContext';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { HighlightsSpotlight } from './components/HighlightsSpotlight';
import { AboutSection } from './components/AboutSection';
import { SkillsSection } from './components/SkillsSection';
import { ProjectsSection } from './components/ProjectsSection';
import { DbmsShowcaseSection } from './components/DbmsShowcaseSection';
import { GitHubSection } from './components/GitHubSection';
import { EducationSection } from './components/EducationSection';
import { ExperienceAndAchievements } from './components/ExperienceAndAchievements';
import { GoalsSection } from './components/GoalsSection';
import { ResumeSection } from './components/ResumeSection';
import { ContactSection } from './components/ContactSection';
import { ProjectDetailPage } from './components/ProjectDetailPage';
import { NotFoundPage } from './components/NotFoundPage';
import { PortfolioEditorModal } from './components/PortfolioEditorModal';
import { Footer } from './components/Footer';
import { DbmsCompetitionWorkbench } from './components/visuals/DbmsCompetitionWorkbench';

const PortfolioRouterView: React.FC = () => {
  const { currentPath, data } = usePortfolio();
  const normalizedPath = currentPath === '/' ? '/' : currentPath.replace(/\/+$/, '');

  if (normalizedPath === '/') {
    return (
      <main id="main">
        <HeroSection />
        <HighlightsSpotlight />
        <AboutSection />
        <SkillsSection />
        <ProjectsSection />
        <DbmsShowcaseSection />
        <GitHubSection />
        <EducationSection />
        <ExperienceAndAchievements />
        <GoalsSection />
        <ResumeSection />
        <ContactSection />
      </main>
    );
  }

  if (normalizedPath === '/dbms-studio') {
    return (
      <main id="main" className="bg-[#EEF2F7] dark:bg-[#0B1526] py-12 lg:py-16">
        <div className="max-w-[1180px] mx-auto px-5">
          <DbmsCompetitionWorkbench initialTab="live-app" />
        </div>
      </main>
    );
  }

  if (normalizedPath.startsWith('/projects/')) {
    const slug = normalizedPath.replace('/projects/', '');
    const matchedProject = data.projects.find((p) => p.slug === slug);
    if (matchedProject) {
      return <ProjectDetailPage project={matchedProject} />;
    }
    return <NotFoundPage />;
  }

  return <NotFoundPage />;
};

export default function App() {
  return (
    <PortfolioProvider>
      <div className="min-h-screen flex flex-col bg-white text-[#2A3648] dark:bg-[#0A1322] dark:text-[#C9D3E1] transition-colors duration-200">
        <Navbar />
        <div className="flex-1">
          <PortfolioRouterView />
        </div>
        <Footer />
        <PortfolioEditorModal />
      </div>
    </PortfolioProvider>
  );
}

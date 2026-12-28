/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, FileText } from 'lucide-react';
import { Header } from './components/Header';
import { ProjectsSection } from './components/ProjectsSection';
import { ContactSection } from './components/ContactSection';
import { ProjectModal } from './components/ProjectModal';
import { WritingModal } from './components/WritingModal';
import { ResumeModal } from './components/ResumeModal';
import { DeployGuideModal } from './components/DeployGuideModal';
import { CustomizeModal } from './components/CustomizeModal';
import {
  DEFAULT_PORTFOLIO_DATA,
  PORTFOLIO_STORAGE_KEY,
  SENT_MESSAGES_STORAGE_KEY,
} from './data/portfolioData';
import { HERO_IMAGE } from './data/portfolioImages';
import {
  buildShareHash,
  filterAndSortProjects,
  getAdjacentProjectId,
  getProjectCategories,
  parseHashRoute,
  parseStoredPortfolio,
} from './utils/portfolioLogic';
import type {
  PortfolioData,
  ProjectSortOption,
  SentMessageRecord,
  WritingArticle,
} from './types/portfolio';

const MARQUEE_ITEMS = [
  'Selected Projects',
  'Open Source',
  'Web Applications',
  'Design Systems',
  'Systems Engineering',
  'Technical Writing',
];

function loadInitialPortfolio(): PortfolioData {
  try {
    const raw = window.localStorage.getItem(PORTFOLIO_STORAGE_KEY);
    return parseStoredPortfolio(raw, DEFAULT_PORTFOLIO_DATA);
  } catch {
    return DEFAULT_PORTFOLIO_DATA;
  }
}

function loadInitialMessages(): SentMessageRecord[] {
  try {
    const raw = window.localStorage.getItem(SENT_MESSAGES_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [data, setData] = useState<PortfolioData>(loadInitialPortfolio);
  const [sentMessages, setSentMessages] = useState<SentMessageRecord[]>(loadInitialMessages);
  const [heroImageFailed, setHeroImageFailed] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<ProjectSortOption>('featured');

  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [activeArticle, setActiveArticle] = useState<WritingArticle | null>(null);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [deployGuideOpen, setDeployGuideOpen] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);

  useEffect(() => {
    document.title = `${data.profile.name} — Portfolio & Projects`;
  }, [data.profile.name]);

  // Sync URL hash deep links (#project/<id>, #article/<id>, #resume)
  useEffect(() => {
    const applyHashRoute = () => {
      const route = parseHashRoute(window.location.hash);
      if (!route) {
        return;
      }
      if (route.type === 'resume') {
        setActiveProjectId(null);
        setActiveArticle(null);
        setResumeOpen(true);
      } else if (route.type === 'project') {
        const match = data.projects.find((item) => item.id === route.id);
        if (match) {
          setActiveArticle(null);
          setResumeOpen(false);
          setActiveProjectId(match.id);
        }
      } else if (route.type === 'article') {
        const match = data.writing.find((item) => item.id === route.id);
        if (match) {
          setActiveProjectId(null);
          setResumeOpen(false);
          setActiveArticle(match);
        }
      }
    };

    applyHashRoute();
    window.addEventListener('hashchange', applyHashRoute);
    return () => window.removeEventListener('hashchange', applyHashRoute);
  }, [data.projects, data.writing]);

  // Scroll-spy for top bar active section highlight
  useEffect(() => {
    const sectionIds = ['work', 'about', 'experience', 'writing', 'contact'];
    const handleScroll = () => {
      const scrollMarker = window.scrollY + 180;
      let current = '';
      for (const id of sectionIds) {
        const element = document.getElementById(id);
        if (element && element.offsetTop <= scrollMarker) {
          current = id === 'contact' ? '' : id;
        }
      }
      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const clearModalHashIfNeeded = () => {
    const route = parseHashRoute(window.location.hash);
    if (route) {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    }
  };

  const handleOpenProject = (id: string) => {
    setActiveProjectId(id);
    window.history.replaceState(null, '', buildShareHash('project', id));
  };

  const handleCloseProject = () => {
    setActiveProjectId(null);
    clearModalHashIfNeeded();
  };

  const handleOpenArticle = (article: WritingArticle) => {
    setActiveArticle(article);
    window.history.replaceState(null, '', buildShareHash('article', article.id));
  };

  const handleCloseArticle = () => {
    setActiveArticle(null);
    clearModalHashIfNeeded();
  };

  const handleOpenResume = () => {
    setResumeOpen(true);
    window.history.replaceState(null, '', '#resume');
  };

  const handleCloseResume = () => {
    setResumeOpen(false);
    clearModalHashIfNeeded();
  };

  const handleSaveData = (next: PortfolioData) => {
    setData(next);
    try {
      window.localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors in restricted browsing contexts.
    }
  };

  const handleResetDefaults = () => {
    setData(DEFAULT_PORTFOLIO_DATA);
    setSelectedCategory('All');
    setSearchQuery('');
    setSortBy('featured');
    try {
      window.localStorage.removeItem(PORTFOLIO_STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
  };

  const handleRecordMessage = (record: SentMessageRecord) => {
    const updated = [record, ...sentMessages].slice(0, 10);
    setSentMessages(updated);
    try {
      window.localStorage.setItem(SENT_MESSAGES_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage errors.
    }
  };

  const categories = useMemo(
    () => getProjectCategories(data.projects),
    [data.projects]
  );

  const filteredProjects = useMemo(
    () => filterAndSortProjects(data.projects, searchQuery, selectedCategory, sortBy),
    [data.projects, searchQuery, selectedCategory, sortBy]
  );

  const activeProjectIndex = activeProjectId
    ? filteredProjects.findIndex((item) => item.id === activeProjectId)
    : -1;
  const activeProject =
    activeProjectIndex >= 0
      ? filteredProjects[activeProjectIndex]
      : data.projects.find((item) => item.id === activeProjectId) ?? null;

  const handleNavigateProject = (direction: 'prev' | 'next') => {
    if (!activeProjectId) {
      return;
    }
    const list = filteredProjects.length > 0 ? filteredProjects : data.projects;
    const nextId = getAdjacentProjectId(list, activeProjectId, direction);
    if (nextId) {
      handleOpenProject(nextId);
    }
  };

  return (
    <div id="top" className="min-h-screen bg-[#FAFAFA] text-[#111111]">
      <div id="portfolio-page-content">
        <Header ownerName={data.profile.name} activeSection={activeSection} />

      <main>
        {/* Split-Screen Editorial Hero */}
        <section className="mx-auto max-w-[1200px] px-5 pt-12 pb-16 sm:px-8 sm:pt-16 sm:pb-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <p className="text-xs font-medium text-[#52525B]">
                  {data.profile.kicker}
                </p>
                <h1
                  className="mt-5 max-w-[18ch] font-semibold tracking-tight text-[#111111] text-balance leading-[1.08]"
                  style={{ fontSize: 'clamp(2.15rem, 3.65vw, 3.35rem)' }}
                >
                  {data.profile.headline}
                </h1>
                <p className="mt-6 max-w-xl text-base leading-[1.65] text-[#52525B]">
                  {data.profile.lead}
                </p>
              </div>

              <div className="mt-9 flex flex-wrap items-center gap-3 sm:gap-4">
                <a
                  href="#work"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#111111] px-4 py-2.5 text-sm font-medium text-white whitespace-nowrap transition-colors duration-150 hover:bg-[#2563EB] sm:px-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                >
                  View Work
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={handleOpenResume}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#E4E4E7] bg-white px-4 py-2.5 text-sm font-medium text-[#111111] whitespace-nowrap transition-colors duration-150 hover:bg-[#F4F4F5] sm:px-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                >
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  Resume
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#E4E4E7] bg-[#ECEEF2] lg:aspect-auto lg:h-full lg:min-h-[420px]">
                {!heroImageFailed ? (
                  <img
                    src={HERO_IMAGE}
                    alt={`Minimalist daylight engineering studio desk of ${data.profile.name}`}
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImageFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#ECEEF2] p-8 text-center">
                    <p className="font-display text-2xl font-semibold text-[#52525B]">
                      {data.profile.name}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Full-width 4-column proof strip directly below the hero split */}
          <dl className="mt-14 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-[#E4E4E7] pt-8 sm:grid-cols-4">
            {data.metrics.map((metric) => (
              <div key={metric.label}>
                <dd className="font-display text-3xl font-semibold tracking-tight tabular-nums text-[#111111]">
                  {metric.value}
                </dd>
                <dt className="mt-1.5 text-sm font-medium text-[#111111]">
                  {metric.label}
                </dt>
                <p className="mt-0.5 text-xs text-[#71717A]">{metric.context}</p>
              </div>
            ))}
          </dl>
        </section>

        {/* Subtle Editorial Marquee Divider */}
        <div
          aria-hidden="true"
          className="overflow-hidden border-y border-[#E4E4E7] bg-white py-3.5"
        >
          <div className="marquee-track text-xs font-medium tracking-wide text-[#71717A]">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex shrink-0 items-center">
                {MARQUEE_ITEMS.map((item) => (
                  <span key={`${dup}-${item}`} className="flex items-center whitespace-nowrap">
                    <span className="px-6">{item}</span>
                    <span className="text-[#D4D4D8]">·</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Projects & Case Studies */}
        <ProjectsSection
          categories={categories}
          selectedCategory={selectedCategory}
          searchQuery={searchQuery}
          sortBy={sortBy}
          projects={filteredProjects}
          totalCount={data.projects.length}
          onCategoryChange={setSelectedCategory}
          onSearchChange={setSearchQuery}
          onSortChange={setSortBy}
          onClearFilters={() => {
            setSelectedCategory('All');
            setSearchQuery('');
            setSortBy('featured');
          }}
          onSelectProject={handleOpenProject}
        />

        {/* About & Experience Spread */}
        <section
          id="about"
          aria-labelledby="about-heading"
          className="border-t border-[#E4E4E7] bg-white"
        >
          <div className="mx-auto max-w-[1200px] px-5 py-20 sm:px-8 sm:py-24">
            <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-6">
                <p className="text-xs font-medium text-[#2563EB]">02. About</p>
                <h2
                  id="about-heading"
                  className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-[#111111] text-balance"
                >
                  {data.profile.aboutHeading}
                </h2>
                <div className="mt-6 space-y-4 text-[15px] leading-[1.7] text-[#3F3F46]">
                  {data.profile.aboutParagraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>

                <div className="mt-10 divide-y divide-[#E4E4E7] border-y border-[#E4E4E7]">
                  {data.focusAreas.map((area) => (
                    <div key={area.number} className="py-5">
                      <h3 className="text-base font-semibold text-[#111111]">
                        <span className="mr-2 font-mono text-sm font-medium text-[#2563EB] tabular-nums">
                          {area.number}
                        </span>
                        {area.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#52525B]">
                        {area.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div id="experience" className="scroll-mt-24 lg:col-span-6">
                <div className="flex items-baseline justify-between gap-4">
                  <p className="text-xs font-medium text-[#2563EB]">Experience</p>
                  <button
                    type="button"
                    onClick={handleOpenResume}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#111111] hover:text-[#2563EB] hover:underline underline-offset-4"
                  >
                    Full Resume
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-5 divide-y divide-[#E4E4E7] border-t border-[#E4E4E7]">
                  {data.experience.map((item) => (
                    <article key={item.id} className="py-6">
                      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                        <h3 className="text-lg font-semibold tracking-tight text-[#111111]">
                          {item.role}
                        </h3>
                        <p className="font-mono text-xs tabular-nums text-[#52525B] whitespace-nowrap">
                          {item.period}
                        </p>
                      </div>
                      <p className="mt-1 text-sm text-[#52525B]">
                        {item.company}
                        <span className="mx-2 text-[#A1A1AA]" aria-hidden="true">·</span>
                        {item.location}
                      </p>
                      <p className="mt-3 text-[15px] leading-relaxed text-[#3F3F46]">
                        {item.summary}
                      </p>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Writing & Technical Notes */}
        <section
          id="writing"
          aria-labelledby="writing-heading"
          className="border-t border-[#E4E4E7] bg-[#FAFAFA]"
        >
          <div className="mx-auto max-w-[1200px] px-5 py-20 sm:px-8 sm:py-24">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-medium text-[#2563EB]">03. Writing</p>
                <h2
                  id="writing-heading"
                  className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-[#111111] text-balance"
                >
                  Notes &amp; essays
                </h2>
              </div>
              <p className="max-w-md text-sm text-[#52525B]">
                Short field notes on frontend craft, durable static hosting, and
                keeping software simple.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {data.writing.map((article) => (
                <article
                  key={article.id}
                  className="group flex flex-col rounded-2xl border border-[#E4E4E7] bg-white p-6 transition-colors duration-200 hover:border-[#A1A1AA]"
                >
                  <button
                    type="button"
                    onClick={() => handleOpenArticle(article)}
                    className="flex h-full flex-col text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB]"
                  >
                    <p className="text-xs text-[#52525B]">
                      <span>{article.topic}</span>
                      <span className="mx-2" aria-hidden="true">·</span>
                      <span>{article.date}</span>
                    </p>
                    <h3 className="mt-3 text-xl font-semibold tracking-tight text-[#111111] transition-colors group-hover:text-[#2563EB]">
                      {article.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#52525B]">
                      {article.excerpt}
                    </p>
                    <p className="mt-auto pt-6 inline-flex items-center gap-1.5 text-xs font-medium text-[#111111] group-hover:text-[#2563EB]">
                      Read note ({article.readTime})
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </p>
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <ContactSection
          profile={data.profile}
          sentMessages={sentMessages}
          onRecordMessage={handleRecordMessage}
        />
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#E4E4E7] bg-[#FAFAFA]">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-4 px-5 py-8 text-xs text-[#52525B] sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>
            © {new Date().getFullYear()} {data.profile.name}. Built for GitHub Pages.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => setCustomizeOpen(true)}
              className="font-medium text-[#111111] whitespace-nowrap transition-colors hover:text-[#2563EB] hover:underline underline-offset-4"
            >
              Customize portfolio
            </button>
            <button
              type="button"
              onClick={() => setDeployGuideOpen(true)}
              className="font-medium text-[#111111] whitespace-nowrap transition-colors hover:text-[#2563EB] hover:underline underline-offset-4"
            >
              GitHub Pages guide
            </button>
            <a
              href={data.profile.githubUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="whitespace-nowrap transition-colors hover:text-[#111111] hover:underline underline-offset-4"
            >
              GitHub
            </a>
            <a
              href="#top"
              className="whitespace-nowrap transition-colors hover:text-[#111111] hover:underline underline-offset-4"
            >
              Back to top
            </a>
          </div>
        </div>
      </footer>
      </div>

      <ProjectModal
        project={activeProject}
        totalCount={filteredProjects.length}
        currentIndex={activeProjectIndex >= 0 ? activeProjectIndex : 0}
        onClose={handleCloseProject}
        onNavigate={handleNavigateProject}
      />

      <WritingModal
        article={activeArticle}
        authorName={data.profile.name}
        onClose={handleCloseArticle}
      />

      <ResumeModal
        open={resumeOpen}
        data={data}
        onClose={handleCloseResume}
      />

      <DeployGuideModal
        open={deployGuideOpen}
        onClose={() => setDeployGuideOpen(false)}
      />

      <CustomizeModal
        open={customizeOpen}
        data={data}
        onSaveData={handleSaveData}
        onResetDefaults={handleResetDefaults}
        onClose={() => setCustomizeOpen(false)}
      />
    </div>
  );
}

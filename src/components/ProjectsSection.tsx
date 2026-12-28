import { ArrowUpRight, Search, X } from 'lucide-react';
import type { ProjectItem, ProjectSortOption } from '../types/portfolio';
import { ProjectMedia } from './ProjectMedia';

interface ProjectsSectionProps {
  categories: string[];
  selectedCategory: string;
  searchQuery: string;
  sortBy: ProjectSortOption;
  projects: ProjectItem[];
  totalCount: number;
  onCategoryChange: (category: string) => void;
  onSearchChange: (value: string) => void;
  onSortChange: (value: ProjectSortOption) => void;
  onClearFilters: () => void;
  onSelectProject: (id: string) => void;
}

export function ProjectsSection({
  categories,
  selectedCategory,
  searchQuery,
  sortBy,
  projects,
  totalCount,
  onCategoryChange,
  onSearchChange,
  onSortChange,
  onClearFilters,
  onSelectProject,
}: ProjectsSectionProps) {
  const showWideLayout =
    selectedCategory === 'All' && !searchQuery.trim() && sortBy === 'featured';

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="mx-auto max-w-[1200px] px-5 py-20 sm:px-8 sm:py-24"
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-medium text-[#2563EB]">01. Selected Work</p>
          <h2
            id="work-heading"
            className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-[#111111] text-balance"
          >
            Projects &amp; case studies
          </h2>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#52525B]">
            A curated index of web products, developer utilities, and systems
            work. Select any project for architecture notes, outcomes, and links.
          </p>
        </div>
        <p className="font-mono text-xs tabular-nums text-[#52525B]">
          Showing {projects.length} of {totalCount} projects
        </p>
      </div>

      <div className="mt-10 flex flex-col gap-4 border-y border-[#E4E4E7] py-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="flex flex-wrap items-center gap-1 rounded-lg bg-[#F1F1F4] p-1"
        >
          {categories.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => onCategoryChange(category)}
                className={`min-h-[36px] rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
                  active
                    ? 'bg-white text-[#111111] shadow-xs'
                    : 'text-[#52525B] hover:text-[#111111]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]"
              aria-hidden="true"
            />
            <label htmlFor="project-search" className="sr-only">
              Search projects
            </label>
            <input
              id="project-search"
              type="search"
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search title or stack..."
              className="h-10 w-full rounded-lg border border-[#E4E4E7] bg-white pl-9 pr-9 text-sm text-[#111111] placeholder:text-[#71717A] sm:w-56 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#71717A] hover:text-[#111111]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="project-sort"
              className="text-xs font-medium text-[#52525B] whitespace-nowrap shrink-0"
            >
              Sort
            </label>
            <select
              id="project-sort"
              value={sortBy}
              onChange={(event) => onSortChange(event.target.value as ProjectSortOption)}
              className="h-10 rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
            >
              <option value="featured">Featured</option>
              <option value="newest">Newest</option>
              <option value="name">Name (A–Z)</option>
            </select>
          </div>
        </div>
      </div>

      {projects.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-[#E4E4E7] bg-white px-6 py-16 text-center">
          <p className="font-display text-xl font-semibold text-[#111111]">
            No matching projects found
          </p>
          <p className="mt-2 text-sm text-[#52525B]">
            Try adjusting your search term or switching back to all categories.
          </p>
          <button
            type="button"
            onClick={onClearFilters}
            className="mt-6 inline-flex min-h-[40px] items-center rounded-lg bg-[#111111] px-5 py-2 text-sm font-medium text-white whitespace-nowrap transition-colors hover:bg-[#2563EB]"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div
          data-testid="projects-grid"
          className={`mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 ${
            showWideLayout ? 'lg:grid-cols-6' : 'lg:grid-cols-3'
          }`}
        >
          {projects.map((project, index) => {
            const getDesktopSpanClass = () => {
              if (!showWideLayout) {
                return '';
              }
              const pattern = [
                'lg:col-span-4',
                'lg:col-span-2',
                'lg:col-span-4',
                'lg:col-span-2',
                'lg:col-span-3',
                'lg:col-span-3',
              ];
              return pattern[index % pattern.length] ?? 'lg:col-span-3';
            };
            const isHeroWide = showWideLayout && (index % 6 === 0 || index % 6 === 2);
            const isBalancedHalf = showWideLayout && (index % 6 === 4 || index % 6 === 5);

            return (
              <article
                key={project.id}
                className={`group flex flex-col overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white transition-colors duration-200 hover:border-[#A1A1AA] ${getDesktopSpanClass()}`}
              >
                <button
                  type="button"
                  onClick={() => onSelectProject(project.id)}
                  className="flex h-full flex-col text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#2563EB]"
                  aria-label={`View case study for ${project.title}`}
                >
                  <ProjectMedia
                    project={project}
                    aspectClassName={
                      isHeroWide
                        ? 'aspect-[16/9] lg:aspect-auto lg:h-[310px]'
                        : isBalancedHalf
                          ? 'aspect-[4/3] lg:aspect-auto lg:h-[260px]'
                          : 'aspect-[4/3] lg:aspect-auto lg:h-[310px]'
                    }
                    interactiveZoom
                  />
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center gap-2 text-xs text-[#52525B]">
                      <span>{project.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{project.year}</span>
                    </div>

                    <div className="mt-2.5 flex items-start justify-between gap-4">
                      <h3 className="text-xl font-semibold tracking-tight text-[#111111] group-hover:text-[#2563EB] transition-colors">
                        {project.title}
                      </h3>
                      <ArrowUpRight
                        className="mt-1 h-4 w-4 shrink-0 text-[#71717A] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#2563EB]"
                        aria-hidden="true"
                      />
                    </div>

                    <p className="mt-2 text-[15px] leading-relaxed text-[#52525B]">
                      {project.summary}
                    </p>

                    <p className="mt-auto pt-5 text-xs text-[#71717A]">
                      {project.stack.slice(0, 4).join(' · ')}
                    </p>
                  </div>
                </button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

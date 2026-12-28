import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Code2, Link2, X } from 'lucide-react';
import { buildShareHash, sanitizeExternalUrl } from '../utils/portfolioLogic';
import type { ProjectItem } from '../types/portfolio';
import { ProjectMedia } from './ProjectMedia';

interface ProjectModalProps {
  project: ProjectItem | null;
  totalCount: number;
  currentIndex: number;
  onClose: () => void;
  onNavigate: (direction: 'prev' | 'next') => void;
}

export function ProjectModal({
  project,
  totalCount,
  currentIndex,
  onClose,
  onNavigate,
}: ProjectModalProps) {
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    setCopiedLink(false);
  }, [project?.id]);

  useEffect(() => {
    if (!project) {
      return;
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowRight' && totalCount > 1) {
        onNavigate('next');
      } else if (event.key === 'ArrowLeft' && totalCount > 1) {
        onNavigate('prev');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, totalCount, onClose, onNavigate]);

  if (!project) {
    return null;
  }

  const safeLiveUrl = sanitizeExternalUrl(project.liveUrl);
  const safeRepoUrl = sanitizeExternalUrl(project.repoUrl);

  const handleCopyShareLink = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}${buildShareHash(
      'project',
      project.id
    )}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/65 p-4 sm:p-6 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white shadow-2xl">
        <div className="flex items-center justify-between gap-4 border-b border-[#E4E4E7] px-6 py-4">
          <div className="flex items-center gap-2 text-xs text-[#52525B] font-mono tabular-nums">
            <span>{project.category}</span>
            <span aria-hidden="true">·</span>
            <span>{project.year}</span>
            {totalCount > 1 && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  {currentIndex + 1} / {totalCount}
                </span>
              </>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3 text-xs font-medium text-[#111111] whitespace-nowrap transition-colors hover:bg-[#F4F4F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
            >
              {copiedLink ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                  Link copied
                </>
              ) : (
                <>
                  <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Share
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close case study"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4E4E7] bg-white text-[#111111] transition-colors hover:bg-[#F4F4F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto">
          <ProjectMedia
            project={project}
            aspectClassName="aspect-[16/9] max-h-[300px] sm:max-h-[340px]"
            className="border-b border-[#E4E4E7]"
          />

          <div className="px-6 py-6 sm:px-10 sm:py-7">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
              <div className="max-w-2xl">
                <h2
                  id="project-modal-title"
                  className="text-3xl font-semibold tracking-tight text-[#111111] text-balance"
                >
                  {project.title}
                </h2>
                <p className="mt-2 text-sm text-[#52525B]">
                  {project.role}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {safeLiveUrl && (
                  <a
                    href={safeLiveUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#111111] px-4 py-2 text-sm font-medium text-white whitespace-nowrap transition-colors hover:bg-[#2563EB]"
                  >
                    Live Preview
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
                {safeRepoUrl && (
                  <a
                    href={safeRepoUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-4 py-2 text-sm font-medium text-[#111111] whitespace-nowrap transition-colors hover:bg-[#F4F4F5]"
                  >
                    <Code2 className="h-4 w-4" aria-hidden="true" />
                    Source Code
                  </a>
                )}
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-5 border-y border-[#E4E4E7] py-4 sm:grid-cols-3">
              {project.outcomes.map((outcome) => (
                <div key={outcome.label}>
                  <p className="font-mono text-xl font-medium tabular-nums text-[#111111]">
                    {outcome.value}
                  </p>
                  <p className="mt-1 text-xs text-[#52525B]">{outcome.label}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-12">
              <div className="md:col-span-8 space-y-6">
                <div>
                  <h3 className="text-base font-semibold text-[#111111]">
                    Overview
                  </h3>
                  <p className="mt-2.5 text-[15px] leading-relaxed text-[#3F3F46]">
                    {project.description}
                  </p>
                </div>

                <div>
                  <h3 className="text-base font-semibold text-[#111111]">
                    Key Contributions
                  </h3>
                  <ul className="mt-3 space-y-2.5 text-[15px] leading-relaxed text-[#3F3F46]">
                    {project.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-3">
                        <span
                          aria-hidden="true"
                          className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-[#2563EB]"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <aside className="md:col-span-4 space-y-6">
                <div>
                  <h3 className="text-sm font-semibold text-[#111111]">
                    Technologies
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
                    {project.stack.join(' · ')}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#111111]">
                    Timeline
                  </h3>
                  <p className="mt-2 font-mono text-sm tabular-nums text-[#52525B]">
                    {project.year}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#111111]">
                    Category
                  </h3>
                  <p className="mt-2 text-sm text-[#52525B]">
                    {project.category}
                  </p>
                </div>
              </aside>
            </div>
          </div>
        </div>

        {totalCount > 1 && (
          <div className="flex items-center justify-between border-t border-[#E4E4E7] bg-[#FAFAFA] px-6 py-3.5">
            <button
              type="button"
              onClick={() => onNavigate('prev')}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3 text-sm font-medium text-[#111111] transition-colors hover:bg-[#ECEEF2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Previous project
            </button>
            <button
              type="button"
              onClick={() => onNavigate('next')}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3 text-sm font-medium text-[#111111] transition-colors hover:bg-[#ECEEF2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
            >
              Next project
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

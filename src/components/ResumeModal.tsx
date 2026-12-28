import { useEffect } from 'react';
import { Printer, X } from 'lucide-react';
import type { PortfolioData } from '../types/portfolio';

interface ResumeModalProps {
  open: boolean;
  data: PortfolioData;
  onClose: () => void;
}

export function ResumeModal({ open, data, onClose }: ResumeModalProps) {
  useEffect(() => {
    if (!open) {
      return;
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.body.classList.add('printing-resume');

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.classList.remove('printing-resume');
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <div
      className="resume-print-overlay fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/60 p-4 sm:p-6 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="resume-print-sheet flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white shadow-2xl">
        <div className="no-print flex items-center justify-between gap-4 border-b border-[#E4E4E7] px-6 py-4">
          <h2 id="resume-modal-title" className="text-sm font-semibold text-[#111111]">
            Curriculum Vitae
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#111111] px-4 py-2 text-xs font-medium text-white whitespace-nowrap transition-colors hover:bg-[#2563EB]"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              Print or Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4E4E7] bg-white text-[#111111] transition-colors hover:bg-[#F4F4F5]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto px-6 py-8 sm:px-10 sm:py-10 space-y-8">
          <div className="border-b border-[#E4E4E7] pb-6">
            <h3 className="text-3xl font-semibold tracking-tight text-[#111111]">
              {data.profile.name}
            </h3>
            <p className="mt-1.5 text-sm text-[#52525B]">{data.profile.kicker}</p>
            <p className="mt-3 text-xs text-[#52525B]">
              <span>{data.profile.email}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>{data.profile.location}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>{data.profile.siteUrl.replace(/^https?:\/\//, '')}</span>
            </p>
          </div>

          <section>
            <h4 className="text-sm font-semibold text-[#111111]">Summary</h4>
            <p className="mt-2 text-sm leading-relaxed text-[#3F3F46]">
              {data.profile.lead}
            </p>
          </section>

          <section>
            <h4 className="text-sm font-semibold text-[#111111]">Experience</h4>
            <div className="mt-3 divide-y divide-[#E4E4E7]">
              {data.experience.map((item) => (
                <div key={item.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
                    <p className="text-sm font-semibold text-[#111111]">
                      {item.role} — {item.company}
                    </p>
                    <p className="font-mono text-xs tabular-nums text-[#52525B] whitespace-nowrap">
                      {item.period}
                    </p>
                  </div>
                  <p className="mt-1 text-xs text-[#71717A]">{item.location}</p>
                  <p className="mt-2 text-sm leading-relaxed text-[#3F3F46]">
                    {item.summary}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h4 className="text-sm font-semibold text-[#111111]">Selected Projects</h4>
            <div className="mt-3 space-y-3">
              {data.projects.slice(0, 4).map((project) => (
                <div key={project.id}>
                  <p className="text-sm text-[#111111]">
                    <span className="font-semibold">{project.title}</span>
                    <span className="mx-2 text-[#A1A1AA]" aria-hidden="true">·</span>
                    <span className="font-mono text-xs tabular-nums text-[#52525B]">
                      {project.year}
                    </span>
                  </p>
                  <p className="mt-0.5 text-sm text-[#3F3F46]">{project.summary}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

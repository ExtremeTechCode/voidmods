import { useEffect, useState } from 'react';
import { Check, Copy, X } from 'lucide-react';

interface DeployGuideModalProps {
  open: boolean;
  onClose: () => void;
}

const COMMANDS = `git init
git add .
git commit -m "Initial portfolio release"
git branch -M main
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main`;

export function DeployGuideModal({ open, onClose }: DeployGuideModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) {
      return;
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(COMMANDS);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/60 p-4 sm:p-6 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="deploy-guide-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white shadow-2xl">
        <div className="flex items-center justify-between gap-4 border-b border-[#E4E4E7] px-6 py-4">
          <h2 id="deploy-guide-title" className="text-base font-semibold text-[#111111]">
            Publishing to GitHub Pages
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close deploy guide"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4E4E7] bg-white text-[#111111] transition-colors hover:bg-[#F4F4F5]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-6 sm:px-8 space-y-6 text-sm leading-relaxed text-[#3F3F46]">
          <p>
            This repository is pre-configured for GitHub Pages. Relative asset
            paths (<code className="font-mono text-xs text-[#111111]">base: &apos;./&apos;</code>),{' '}
            <code className="font-mono text-xs text-[#111111]">public/.nojekyll</code>, and an
            automated workflow at{' '}
            <code className="font-mono text-xs text-[#111111]">
              .github/workflows/deploy.yml
            </code>{' '}
            are already in place.
          </p>

          <ol className="space-y-4">
            <li className="border-t border-[#E4E4E7] pt-4">
              <p className="font-semibold text-[#111111]">1. Push to a GitHub repository</p>
              <p className="mt-1">
                Sync this project directly to GitHub, or create a repository named{' '}
                <code className="font-mono text-xs text-[#111111]">&lt;username&gt;.github.io</code>{' '}
                (or any project repository name) and push the <code className="font-mono text-xs text-[#111111]">main</code> branch.
              </p>
              <div className="relative mt-3 overflow-hidden rounded-xl border border-[#E4E4E7] bg-[#FAFAFA]">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="absolute right-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1 text-xs font-medium text-[#111111] transition-colors hover:bg-[#F4F4F5]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copy
                    </>
                  )}
                </button>
                <pre className="overflow-x-auto p-4 pr-24 font-mono text-xs leading-relaxed text-[#111111]">
                  <code>{COMMANDS}</code>
                </pre>
              </div>
            </li>

            <li className="border-t border-[#E4E4E7] pt-4">
              <p className="font-semibold text-[#111111]">2. Enable GitHub Actions as the source</p>
              <p className="mt-1">
                On GitHub, open <strong>Settings → Pages</strong> and set{' '}
                <strong>Build and deployment → Source</strong> to{' '}
                <strong>GitHub Actions</strong>.
              </p>
            </li>

            <li className="border-t border-[#E4E4E7] pt-4">
              <p className="font-semibold text-[#111111]">3. Edit your permanent content</p>
              <p className="mt-1">
                Any edits made in the in-app portfolio editor save to your browser.
                Export the JSON from the editor or update{' '}
                <code className="font-mono text-xs text-[#111111]">src/data/portfolioData.ts</code>{' '}
                and push to rebuild automatically.
              </p>
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}

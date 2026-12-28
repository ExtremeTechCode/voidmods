import { useEffect, useState } from 'react';
import { Check, Link2, X } from 'lucide-react';
import { buildShareHash } from '../utils/portfolioLogic';
import type { WritingArticle } from '../types/portfolio';

interface WritingModalProps {
  article: WritingArticle | null;
  authorName: string;
  onClose: () => void;
}

export function WritingModal({ article, authorName, onClose }: WritingModalProps) {
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    setCopiedLink(false);
  }, [article?.id]);

  useEffect(() => {
    if (!article) {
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
  }, [article, onClose]);

  if (!article) {
    return null;
  }

  const handleCopyShareLink = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}${buildShareHash(
      'article',
      article.id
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/60 p-4 sm:p-6 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="article-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white shadow-2xl">
        <div className="flex items-center justify-between gap-4 border-b border-[#E4E4E7] px-6 py-4">
          <p className="text-xs text-[#52525B]">
            <span>{article.topic}</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>{article.date}</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>{article.readTime}</span>
          </p>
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
              aria-label="Close article"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4E4E7] bg-white text-[#111111] transition-colors hover:bg-[#F4F4F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <article className="overflow-y-auto px-6 py-8 sm:px-10 sm:py-10">
          <h2
            id="article-modal-title"
            className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#111111] text-balance"
          >
            {article.title}
          </h2>
          <p className="mt-2 text-sm text-[#52525B]">By {authorName}</p>
          <div className="mt-8 space-y-5 text-[15px] leading-[1.75] text-[#27272A]">
            {article.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </article>
      </div>
    </div>
  );
}

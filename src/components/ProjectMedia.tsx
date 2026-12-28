import { useState } from 'react';
import { PROJECT_IMAGES } from '../data/portfolioImages';
import type { ProjectItem } from '../types/portfolio';

interface ProjectMediaProps {
  project: ProjectItem;
  aspectClassName?: string;
  className?: string;
  interactiveZoom?: boolean;
}

function SchematicArtwork({ title, year }: { title: string; year: number }) {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#F1F3F6]">
      <svg
        viewBox="0 0 640 420"
        className="h-full w-full"
        role="img"
        aria-label={`Architectural token grid diagram for ${title}`}
      >
        <defs>
          <pattern
            id="fine-grid"
            width="32"
            height="32"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 32 0 L 0 0 0 32"
              fill="none"
              stroke="#DCE1E8"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="640" height="420" fill="#F4F5F7" />
        <rect width="640" height="420" fill="url(#fine-grid)" />

        <rect
          x="64"
          y="64"
          width="224"
          height="292"
          rx="12"
          fill="#FFFFFF"
          stroke="#D4D8DF"
          strokeWidth="1.5"
        />
        <rect x="88" y="96" width="108" height="12" rx="4" fill="#111111" />
        <rect x="88" y="122" width="168" height="8" rx="4" fill="#A1A1AA" />
        <rect x="88" y="156" width="176" height="56" rx="8" fill="#111111" />
        <rect x="88" y="228" width="82" height="44" rx="8" fill="#2563EB" />
        <rect x="182" y="228" width="82" height="44" rx="8" fill="#E4E4E7" />
        <rect x="88" y="288" width="176" height="36" rx="8" fill="#F4F4F5" stroke="#E4E4E7" />

        <rect
          x="320"
          y="64"
          width="256"
          height="136"
          rx="12"
          fill="#FFFFFF"
          stroke="#D4D8DF"
          strokeWidth="1.5"
        />
        <line x1="344" y1="108" x2="552" y2="108" stroke="#E4E4E7" strokeWidth="1" />
        <line x1="344" y1="138" x2="552" y2="138" stroke="#E4E4E7" strokeWidth="1" />
        <line x1="344" y1="168" x2="552" y2="168" stroke="#E4E4E7" strokeWidth="1" />
        <rect x="344" y="88" width="60" height="8" rx="3" fill="#2563EB" />
        <rect x="424" y="88" width="96" height="8" rx="3" fill="#71717A" />
        <rect x="344" y="118" width="112" height="8" rx="3" fill="#111111" />
        <rect x="344" y="148" width="164" height="8" rx="3" fill="#52525B" />

        <rect
          x="320"
          y="220"
          width="256"
          height="136"
          rx="12"
          fill="#FFFFFF"
          stroke="#D4D8DF"
          strokeWidth="1.5"
        />
        <circle cx="384" cy="288" r="36" fill="none" stroke="#E4E4E7" strokeWidth="10" />
        <path
          d="M 384 252 A 36 36 0 1 1 350 301"
          fill="none"
          stroke="#2563EB"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <rect x="444" y="264" width="104" height="10" rx="4" fill="#111111" />
        <rect x="444" y="284" width="76" height="8" rx="4" fill="#71717A" />
        <rect x="444" y="304" width="92" height="8" rx="4" fill="#A1A1AA" />
      </svg>
      <span className="sr-only">
        {title} ({year}) visual diagram
      </span>
    </div>
  );
}

export function ProjectMedia({
  project,
  aspectClassName = 'aspect-[4/3]',
  className = '',
  interactiveZoom = false,
}: ProjectMediaProps) {
  const [failed, setFailed] = useState(false);

  const imageSrc =
    project.customImageUrl ||
    (project.imageKey !== 'schematic' ? PROJECT_IMAGES[project.imageKey] : undefined);

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#ECEEF2] ${aspectClassName} ${className}`}
    >
      {imageSrc && !failed ? (
        <img
          src={imageSrc}
          alt={`${project.title} — ${project.category} project showcase`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover ${
            interactiveZoom
              ? 'transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]'
              : ''
          }`}
        />
      ) : (
        <div
          className={`h-full w-full ${
            interactiveZoom
              ? 'transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02]'
              : ''
          }`}
        >
          <SchematicArtwork title={project.title} year={project.year} />
        </div>
      )}
    </div>
  );
}

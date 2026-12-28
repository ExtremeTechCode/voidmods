import type {
  ContactFormErrors,
  ContactFormInput,
  CustomProjectInput,
  PortfolioData,
  ProjectCategory,
  ProjectItem,
  ProjectSortOption,
} from '../types/portfolio';

export const PROJECT_CATEGORIES: readonly ProjectCategory[] = [
  'Web Apps',
  'Systems',
  'Design',
  'Open Source',
];

export function getProjectCategories(projects: ProjectItem[]): string[] {
  const seen = new Set<string>();
  for (const project of projects) {
    seen.add(project.category);
  }
  const ordered = PROJECT_CATEGORIES.filter((cat) => seen.has(cat));
  return ['All', ...ordered];
}

export function filterAndSortProjects(
  projects: ProjectItem[],
  query: string,
  category: string,
  sortBy: ProjectSortOption
): ProjectItem[] {
  const normalizedQuery = query.trim().toLowerCase();

  const filtered = projects.filter((project) => {
    const matchesCategory = category === 'All' || project.category === category;
    if (!matchesCategory) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    const haystack = [
      project.title,
      project.summary,
      project.category,
      project.role,
      String(project.year),
      ...project.stack,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    if (sortBy === 'featured') {
      if (a.featured !== b.featured) {
        return a.featured ? -1 : 1;
      }
      if (b.year !== a.year) {
        return b.year - a.year;
      }
      return a.title.localeCompare(b.title);
    }
    if (sortBy === 'newest') {
      if (b.year !== a.year) {
        return b.year - a.year;
      }
      return a.title.localeCompare(b.title);
    }
    return a.title.localeCompare(b.title);
  });

  return sorted;
}

export function getAdjacentProjectId(
  projects: ProjectItem[],
  currentId: string,
  direction: 'prev' | 'next'
): string | null {
  if (projects.length === 0) {
    return null;
  }
  const currentIndex = projects.findIndex((item) => item.id === currentId);
  if (currentIndex === -1) {
    return projects[0].id;
  }
  if (projects.length === 1) {
    return projects[0].id;
  }
  const offset = direction === 'next' ? 1 : -1;
  const nextIndex = (currentIndex + offset + projects.length) % projects.length;
  return projects[nextIndex].id;
}

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export function validateContactForm(input: ContactFormInput): {
  isValid: boolean;
  errors: ContactFormErrors;
} {
  const errors: ContactFormErrors = {};
  const name = input.name.trim();
  const email = input.email.trim();
  const subject = input.subject.trim();
  const message = input.message.trim();

  if (name.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }
  if (!email) {
    errors.email = 'Please enter your email address.';
  } else if (!isValidEmail(email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (subject.length < 3) {
    errors.subject = 'Please add a brief subject line.';
  }
  if (message.length < 15) {
    errors.message = 'Please write a message of at least 15 characters.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildMailtoHref(
  recipientEmail: string,
  input: ContactFormInput
): string {
  const safeRecipient = recipientEmail.trim();
  const subject = encodeURIComponent(input.subject.trim());
  const body = encodeURIComponent(
    `From: ${input.name.trim()} (${input.email.trim()})\n\n${input.message.trim()}`
  );
  return `mailto:${safeRecipient}?subject=${subject}&body=${body}`;
}

export function sanitizeExternalUrl(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) {
    return null;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function validateProjectInput(input: CustomProjectInput): {
  isValid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};
  const title = input.title.trim();
  const yearNum = Number(input.year);
  const currentYear = 2030;

  if (title.length < 2) {
    errors.title = 'Enter a project title (at least 2 characters).';
  }
  if (!Number.isInteger(yearNum) || yearNum < 2000 || yearNum > currentYear) {
    errors.year = `Enter a valid year between 2000 and ${currentYear}.`;
  }
  if (input.role.trim().length < 2) {
    errors.role = 'Enter your role on the project.';
  }
  if (input.summary.trim().length < 10) {
    errors.summary = 'Write a short summary (at least 10 characters).';
  }
  if (input.repoUrl.trim() && !sanitizeExternalUrl(input.repoUrl)) {
    errors.repoUrl = 'Use a valid http:// or https:// URL.';
  }
  if (input.liveUrl.trim() && !sanitizeExternalUrl(input.liveUrl)) {
    errors.liveUrl = 'Use a valid http:// or https:// URL.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function createProjectFromInput(
  input: CustomProjectInput,
  existingIds: string[]
): ProjectItem {
  const baseSlug = slugifyTitle(input.title) || 'project';
  let candidate = baseSlug;
  let counter = 2;
  const idSet = new Set(existingIds);
  while (idSet.has(candidate)) {
    candidate = `${baseSlug}-${counter}`;
    counter += 1;
  }

  const stack = input.stackText
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

  return {
    id: candidate,
    title: input.title.trim(),
    category: input.category,
    year: Number(input.year),
    role: input.role.trim(),
    summary: input.summary.trim(),
    description:
      input.description.trim() || input.summary.trim(),
    highlights: [
      'Custom entry added via the portfolio editor and saved locally in your browser.',
    ],
    stack: stack.length > 0 ? stack : ['TypeScript'],
    outcomes: [
      { label: 'Status', value: 'Published' },
      { label: 'Year', value: String(Number(input.year)) },
    ],
    imageKey: 'schematic',
    repoUrl: sanitizeExternalUrl(input.repoUrl) ?? '',
    liveUrl: sanitizeExternalUrl(input.liveUrl) ?? '',
    featured: input.featured,
    layoutSpan: 'standard',
  };
}

export function serializePortfolioExport(data: PortfolioData): string {
  return JSON.stringify(data, null, 2);
}

export function parseStoredPortfolio(
  raw: string | null,
  fallback: PortfolioData
): PortfolioData {
  if (!raw) {
    return fallback;
  }
  try {
    const parsed = JSON.parse(raw) as Partial<PortfolioData>;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !parsed.profile ||
      typeof parsed.profile.name !== 'string' ||
      !Array.isArray(parsed.projects)
    ) {
      return fallback;
    }
    return {
      profile: {
        ...fallback.profile,
        ...parsed.profile,
      },
      metrics: Array.isArray(parsed.metrics) ? parsed.metrics : fallback.metrics,
      focusAreas: Array.isArray(parsed.focusAreas)
        ? parsed.focusAreas
        : fallback.focusAreas,
      projects: parsed.projects,
      experience: Array.isArray(parsed.experience)
        ? parsed.experience
        : fallback.experience,
      writing: Array.isArray(parsed.writing) ? parsed.writing : fallback.writing,
    };
  } catch {
    return fallback;
  }
}

export type HashRoute =
  | { type: 'project'; id: string }
  | { type: 'article'; id: string }
  | { type: 'resume' }
  | null;

export function parseHashRoute(hash: string): HashRoute {
  const cleaned = hash.trim().replace(/^#\/?/, '');
  if (!cleaned) {
    return null;
  }
  if (cleaned === 'resume') {
    return { type: 'resume' };
  }
  if (cleaned.startsWith('project/')) {
    const id = decodeURIComponent(cleaned.slice('project/'.length)).trim();
    return id ? { type: 'project', id } : null;
  }
  if (cleaned.startsWith('article/')) {
    const id = decodeURIComponent(cleaned.slice('article/'.length)).trim();
    return id ? { type: 'article', id } : null;
  }
  return null;
}

export function buildShareHash(
  type: 'project' | 'article',
  id: string
): string {
  return `#${type}/${encodeURIComponent(id.trim())}`;
}

export function updateProjectInList(
  projects: ProjectItem[],
  id: string,
  input: CustomProjectInput
): ProjectItem[] {
  const stack = input.stackText
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

  return projects.map((project) => {
    if (project.id !== id) {
      return project;
    }
    return {
      ...project,
      title: input.title.trim(),
      category: input.category,
      year: Number(input.year),
      role: input.role.trim(),
      summary: input.summary.trim(),
      description: input.description.trim() || input.summary.trim(),
      stack: stack.length > 0 ? stack : ['TypeScript'],
      repoUrl: sanitizeExternalUrl(input.repoUrl) ?? '',
      liveUrl: sanitizeExternalUrl(input.liveUrl) ?? '',
      featured: input.featured,
    };
  });
}

export interface ExperienceFormInput {
  period: string;
  role: string;
  company: string;
  location: string;
  summary: string;
}

export function validateExperienceInput(input: ExperienceFormInput): {
  isValid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};
  if (input.period.trim().length < 4) {
    errors.period = 'Enter a year or range (e.g. 2023 — Present).';
  }
  if (input.role.trim().length < 2) {
    errors.role = 'Enter a job title or role.';
  }
  if (input.company.trim().length < 2) {
    errors.company = 'Enter a company or organization.';
  }
  if (input.summary.trim().length < 10) {
    errors.summary = 'Write a brief summary (at least 10 characters).';
  }
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function createExperienceFromInput(
  input: ExperienceFormInput,
  existingIds: string[]
): {
  id: string;
  period: string;
  role: string;
  company: string;
  location: string;
  summary: string;
} {
  const baseSlug = `exp-${slugifyTitle(input.company) || 'role'}`;
  let candidate = baseSlug;
  let counter = 2;
  const idSet = new Set(existingIds);
  while (idSet.has(candidate)) {
    candidate = `${baseSlug}-${counter}`;
    counter += 1;
  }
  return {
    id: candidate,
    period: input.period.trim(),
    role: input.role.trim(),
    company: input.company.trim(),
    location: input.location.trim() || 'Remote',
    summary: input.summary.trim(),
  };
}

export function normalizeCustomDomain(raw: string): string | null {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/\/.*$/, '')
    .replace(/\.$/, '');
  if (!cleaned) {
    return null;
  }
  const hostnamePattern =
    /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;
  return hostnamePattern.test(cleaned) ? cleaned : null;
}

export type ProjectCategory = 'Web Apps' | 'Systems' | 'Design' | 'Open Source';

export type ProjectSortOption = 'featured' | 'newest' | 'name';

export type ProjectImageKey =
  | 'ledger'
  | 'transit'
  | 'audio'
  | 'engine'
  | 'reader'
  | 'schematic';

export interface ProjectOutcome {
  label: string;
  value: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: ProjectCategory;
  year: number;
  role: string;
  summary: string;
  description: string;
  highlights: string[];
  stack: string[];
  outcomes: ProjectOutcome[];
  imageKey: ProjectImageKey;
  customImageUrl?: string;
  repoUrl: string;
  liveUrl: string;
  featured: boolean;
  layoutSpan?: 'wide' | 'standard';
}

export interface ExperienceItem {
  id: string;
  period: string;
  role: string;
  company: string;
  location: string;
  summary: string;
}

export interface FocusArea {
  number: string;
  title: string;
  detail: string;
}

export interface HighlightMetric {
  value: string;
  label: string;
  context: string;
}

export interface WritingArticle {
  id: string;
  title: string;
  date: string;
  readTime: string;
  topic: string;
  excerpt: string;
  paragraphs: string[];
}

export interface PortfolioProfile {
  name: string;
  kicker: string;
  headline: string;
  lead: string;
  aboutHeading: string;
  aboutParagraphs: string[];
  email: string;
  location: string;
  githubUrl: string;
  linkedinUrl: string;
  siteUrl: string;
  availability: string;
}

export interface PortfolioData {
  profile: PortfolioProfile;
  metrics: HighlightMetric[];
  focusAreas: FocusArea[];
  projects: ProjectItem[];
  experience: ExperienceItem[];
  writing: WritingArticle[];
}

export interface ContactFormInput {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactFormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

export interface SentMessageRecord {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  sentAt: string;
}

export interface CustomProjectInput {
  title: string;
  category: ProjectCategory;
  year: string;
  role: string;
  summary: string;
  description: string;
  stackText: string;
  repoUrl: string;
  liveUrl: string;
  featured: boolean;
}

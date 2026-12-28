import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMailtoHref,
  createProjectFromInput,
  filterAndSortProjects,
  getAdjacentProjectId,
  getProjectCategories,
  parseStoredPortfolio,
  sanitizeExternalUrl,
  slugifyTitle,
  validateContactForm,
  validateProjectInput,
} from './portfolioLogic';
import type { PortfolioData, ProjectItem } from '../types/portfolio';

const sampleProjects: ProjectItem[] = [
  {
    id: 'meridian-ledger',
    title: 'Meridian Ledger',
    category: 'Web Apps',
    year: 2026,
    role: 'Lead Engineer',
    summary: 'Multi-currency cashflow reporting tool for distributed studios.',
    description: 'Detailed case study.',
    highlights: ['Sub-second queries'],
    stack: ['React', 'TypeScript', 'PostgreSQL'],
    outcomes: [{ label: 'Adoption', value: '42 studios' }],
    imageKey: 'ledger',
    repoUrl: 'https://github.com/example/meridian-ledger',
    liveUrl: 'https://example.com/meridian',
    featured: true,
    layoutSpan: 'wide',
  },
  {
    id: 'cobalt-bus',
    title: 'Cobalt Queue',
    category: 'Systems',
    year: 2025,
    role: 'Creator',
    summary: 'Lightweight durable job scheduler written in Rust.',
    description: 'Detailed systems study.',
    highlights: ['Zero dependencies'],
    stack: ['Rust', 'SQLite'],
    outcomes: [{ label: 'Throughput', value: '14k jobs/s' }],
    imageKey: 'engine',
    repoUrl: 'https://github.com/example/cobalt-queue',
    liveUrl: '',
    featured: false,
    layoutSpan: 'wide',
  },
  {
    id: 'atlas-type',
    title: 'Atlas Reader',
    category: 'Design',
    year: 2024,
    role: 'Designer & Engineer',
    summary: 'Calm long-form essay reader built for high legibility.',
    description: 'Detailed design study.',
    highlights: ['Keyboard-first navigation'],
    stack: ['CSS', 'React'],
    outcomes: [{ label: 'Completion', value: '+31% read-through' }],
    imageKey: 'reader',
    repoUrl: 'https://github.com/example/atlas-reader',
    liveUrl: 'https://example.com/atlas',
    featured: true,
    layoutSpan: 'standard',
  },
];

test('getProjectCategories returns All first followed by present categories in order', () => {
  assert.deepEqual(getProjectCategories(sampleProjects), [
    'All',
    'Web Apps',
    'Systems',
    'Design',
  ]);
});

test('filterAndSortProjects filters by category and search query across stack and title', () => {
  const rustMatches = filterAndSortProjects(sampleProjects, 'rust', 'All', 'featured');
  assert.deepEqual(
    rustMatches.map((p) => p.id),
    ['cobalt-bus']
  );

  const webApps = filterAndSortProjects(sampleProjects, '', 'Web Apps', 'newest');
  assert.deepEqual(
    webApps.map((p) => p.id),
    ['meridian-ledger']
  );

  const empty = filterAndSortProjects(sampleProjects, 'nonexistent-xyz', 'All', 'name');
  assert.equal(empty.length, 0);
});

test('filterAndSortProjects sorts featured first, newest descending, and name ascending', () => {
  const byFeatured = filterAndSortProjects(sampleProjects, '', 'All', 'featured');
  assert.deepEqual(
    byFeatured.map((p) => p.id),
    ['meridian-ledger', 'atlas-type', 'cobalt-bus']
  );

  const byNewest = filterAndSortProjects(sampleProjects, '', 'All', 'newest');
  assert.deepEqual(
    byNewest.map((p) => p.id),
    ['meridian-ledger', 'cobalt-bus', 'atlas-type']
  );

  const byName = filterAndSortProjects(sampleProjects, '', 'All', 'name');
  assert.deepEqual(
    byName.map((p) => p.id),
    ['atlas-type', 'cobalt-bus', 'meridian-ledger']
  );
});

test('getAdjacentProjectId wraps smoothly in both directions', () => {
  assert.equal(getAdjacentProjectId(sampleProjects, 'meridian-ledger', 'prev'), 'atlas-type');
  assert.equal(getAdjacentProjectId(sampleProjects, 'atlas-type', 'next'), 'meridian-ledger');
  assert.equal(getAdjacentProjectId(sampleProjects, 'cobalt-bus', 'next'), 'atlas-type');
  assert.equal(getAdjacentProjectId([], 'meridian-ledger', 'next'), null);
});

test('validateContactForm rejects invalid fields and accepts valid submissions', () => {
  const invalid = validateContactForm({
    name: 'A',
    email: 'bad-email',
    subject: 'Hi',
    message: 'Too short',
  });
  assert.equal(invalid.isValid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.subject);
  assert.ok(invalid.errors.message);

  const valid = validateContactForm({
    name: 'Amara Perera',
    email: 'amara@example.com',
    subject: 'Project collaboration',
    message: 'I would love to discuss collaborating on a new web product this quarter.',
  });
  assert.equal(valid.isValid, true);
  assert.deepEqual(valid.errors, {});
});

test('buildMailtoHref encodes subject and body safely', () => {
  const href = buildMailtoHref('sanuyugeeth@gmail.com', {
    name: 'Amara',
    email: 'amara@example.com',
    subject: 'Hello & Welcome',
    message: 'Testing line\nbreak encoding',
  });
  assert.ok(href.startsWith('mailto:sanuyugeeth@gmail.com?subject=Hello%20%26%20Welcome&body='));
  assert.ok(href.includes('Testing%20line%0Abreak%20encoding'));
});

test('sanitizeExternalUrl allows http/https and rejects javascript URLs', () => {
  assert.equal(sanitizeExternalUrl('https://github.com/sanuyugeeth'), 'https://github.com/sanuyugeeth');
  assert.equal(sanitizeExternalUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeExternalUrl('not a url'), null);
  assert.equal(sanitizeExternalUrl(''), null);
});

test('slugifyTitle and createProjectFromInput generate unique slugs and split tags', () => {
  assert.equal(slugifyTitle('  My Cool App v2! '), 'my-cool-app-v2');
  const created = createProjectFromInput(
    {
      title: 'Meridian Ledger',
      category: 'Open Source',
      year: '2026',
      role: 'Author',
      summary: 'A clean CLI companion for personal finance exports.',
      description: '',
      stackText: 'TypeScript, Node, CLI',
      repoUrl: 'https://github.com/example/cli',
      liveUrl: '',
      featured: true,
    },
    ['meridian-ledger']
  );
  assert.equal(created.id, 'meridian-ledger-2');
  assert.deepEqual(created.stack, ['TypeScript', 'Node', 'CLI']);
  assert.equal(created.description, created.summary);
});

test('validateProjectInput enforces required fields and URL scheme', () => {
  const res = validateProjectInput({
    title: 'X',
    category: 'Web Apps',
    year: '1999',
    role: '',
    summary: 'short',
    description: '',
    stackText: '',
    repoUrl: 'ftp://example.com',
    liveUrl: 'javascript:void(0)',
    featured: false,
  });
  assert.equal(res.isValid, false);
  assert.ok(res.errors.title);
  assert.ok(res.errors.year);
  assert.ok(res.errors.role);
  assert.ok(res.errors.summary);
  assert.ok(res.errors.repoUrl);
  assert.ok(res.errors.liveUrl);
});

test('parseStoredPortfolio falls back cleanly on corrupt JSON', () => {
  const fallback: PortfolioData = {
    profile: {
      name: 'Sanu Yugeeth',
      kicker: 'Engineer',
      headline: 'Headline',
      lead: 'Lead',
      aboutHeading: 'About',
      aboutParagraphs: ['Bio'],
      email: 'sanuyugeeth@gmail.com',
      location: 'Colombo',
      githubUrl: 'https://github.com/sanuyugeeth',
      linkedinUrl: 'https://linkedin.com/in/sanuyugeeth',
      siteUrl: 'https://sanuyugeeth.github.io',
      availability: 'Open to opportunities',
    },
    metrics: [],
    focusAreas: [],
    projects: sampleProjects,
    experience: [],
    writing: [],
  };

  assert.equal(parseStoredPortfolio('{invalid', fallback), fallback);
  assert.equal(parseStoredPortfolio(null, fallback), fallback);
  const custom = parseStoredPortfolio(
    JSON.stringify({
      ...fallback,
      profile: { ...fallback.profile, name: 'Updated Name' },
    }),
    fallback
  );
  assert.equal(custom.profile.name, 'Updated Name');
});

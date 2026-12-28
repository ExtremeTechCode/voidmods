import type { PortfolioData } from '../types/portfolio';

export const PORTFOLIO_STORAGE_KEY = 'voidstash_portfolio_data_v1';
export const SENT_MESSAGES_STORAGE_KEY = 'voidstash_portfolio_messages_v1';

export const DEFAULT_PORTFOLIO_DATA: PortfolioData = {
  profile: {
    name: 'Voidstash',
    kicker: 'Software Engineer · Product Builder · Colombo & Remote',
    headline: 'Building thoughtful software and resilient web systems.',
    lead: 'Voidstash is the personal portfolio and project archive where I share fast, accessible interfaces, backend infrastructure, and open-source tools built for everyday use.',
    aboutHeading: 'Engineering with editorial clarity and pragmatic discipline.',
    aboutParagraphs: [
      'Over the past six years I have worked across product teams and independent open-source projects, moving comfortably between frontend craft, distributed systems, and interface architecture.',
      'I care deeply about software that stays maintainable years after launch: readable type systems, predictable state models, restrained interfaces, and measurable speed on everyday devices.',
      'Voidstash is statically built with React, TypeScript, and Vite and pre-configured for free hosting on GitHub Pages with optional custom domain support. You can customize any detail right from the editor in the footer.',
    ],
    email: 'sanuyugeeth@gmail.com',
    location: 'Colombo, Sri Lanka · UTC+5:30',
    githubUrl: 'https://github.com/sanuyugeeth',
    linkedinUrl: 'https://www.linkedin.com/in/sanuyugeeth',
    siteUrl: 'https://sanuyugeeth.github.io/voidstash',
    availability: 'Available for select freelance work & engineering roles',
  },
  metrics: [
    {
      value: '6+',
      label: 'Years building',
      context: 'Production web apps & APIs',
    },
    {
      value: '24',
      label: 'Shipped projects',
      context: 'Client products & personal tools',
    },
    {
      value: '18k+',
      label: 'Package installs',
      context: 'Open-source tooling downloads',
    },
    {
      value: '99.9%',
      label: 'Uptime average',
      context: 'Across maintained services',
    },
  ],
  focusAreas: [
    {
      number: '01.',
      title: 'Frontend Architecture & Design Systems',
      detail:
        'Accessible React and TypeScript interfaces, component libraries, keyboard-first workflows, and disciplined visual hierarchy.',
    },
    {
      number: '02.',
      title: 'Full-Stack Web Applications',
      detail:
        'End-to-end product delivery spanning REST/GraphQL APIs, relational data modeling, caching layers, and automated testing.',
    },
    {
      number: '03.',
      title: 'Developer Tooling & Open Source',
      detail:
        'Static-site generators, CLI utilities, build pipelines, and documentation-first libraries published on GitHub and npm.',
    },
  ],
  projects: [
    {
      id: 'meridian-ledger',
      title: 'Meridian Ledger',
      category: 'Web Apps',
      year: 2026,
      role: 'Lead Frontend & Product Engineer',
      summary:
        'A calm multi-currency treasury and invoice workspace built for small distributed design and engineering studios.',
      description:
        'Distributed teams often juggle three spreadsheets, a bank portal, and two invoicing tools just to answer how much runway remains. Meridian Ledger unifies cashflow forecasting, multi-currency reconciliation, and client retainer tracking into one fast keyboard-driven web interface.',
      highlights: [
        'Engineered deterministic currency conversion tables with tabular numeral alignment and instant scenario toggling.',
        'Reduced monthly reconciliation time from half a day to under 20 minutes via CSV rule pipelines.',
        'Built with strict keyboard navigation, accessible dialog states, and offline-resilient draft persistence.',
      ],
      stack: ['React', 'TypeScript', 'Tailwind CSS', 'PostgreSQL', 'Node.js'],
      outcomes: [
        { label: 'Active studios', value: '42 teams' },
        { label: 'Reconciliation time', value: '-78% / month' },
        { label: 'LCP performance', value: '0.9s median' },
      ],
      imageKey: 'ledger',
      repoUrl: 'https://github.com/sanuyugeeth/meridian-ledger',
      liveUrl: 'https://sanuyugeeth.github.io/meridian-ledger',
      featured: true,
      layoutSpan: 'wide',
    },
    {
      id: 'lanka-transit-live',
      title: 'Line Atlas Transit',
      category: 'Web Apps',
      year: 2025,
      role: 'Full-Stack Engineer',
      summary:
        'An accessible commuter route planner and timetable visualizer designed for low-bandwidth mobile connections.',
      description:
        'Built to make urban rail and bus schedules legible at a glance, Line Atlas parses open timetable feeds into a compact static bundle that loads instantaneously on 3G networks. Commuters can save frequent corridors and view disruption advisories offline.',
      highlights: [
        'Compressed regional schedule graphs by 64% using delta-encoded JSON indices cached in the browser.',
        'Designed high-contrast route diagrams that communicate line status with text labels alongside color.',
        'Automated nightly timetable validation and static deployment through GitHub Actions.',
      ],
      stack: ['TypeScript', 'Vite', 'PWA', 'GeoJSON'],
      outcomes: [
        { label: 'Bundle size', value: '48 KB gzip' },
        { label: 'Offline cache', value: '100% routes' },
        { label: 'Monthly visits', value: '12.4k riders' },
      ],
      imageKey: 'transit',
      repoUrl: 'https://github.com/sanuyugeeth/line-atlas',
      liveUrl: 'https://sanuyugeeth.github.io/line-atlas',
      featured: true,
      layoutSpan: 'standard',
    },
    {
      id: 'tone-bench',
      title: 'Tone Bench DSP',
      category: 'Design',
      year: 2025,
      role: 'Interaction Designer & Audio Engineer',
      summary:
        'A tactile browser-based rotary synthesizer and loudness meter modeled after classic studio hardware.',
      description:
        'Tone Bench explores how physical hardware restraint translates to the web. Instead of dense parameter racks, it exposes three precision-weighted rotary controls, clean real-time waveform inspection, and shareable URL presets powered by the Web Audio API.',
      highlights: [
        'Implemented zero-zipper parameter smoothing directly in an AudioWorklet node.',
        'Crafted pointer-drag and arrow-key accessible rotary controls with haptic-like detent feedback.',
        'Enabled lossless patch sharing by encoding presets cleanly into the URL hash.',
      ],
      stack: ['Web Audio API', 'React', 'SVG', 'TypeScript'],
      outcomes: [
        { label: 'Audio latency', value: '< 8 ms buffer' },
        { label: 'Shared patches', value: '3.2k presets' },
        { label: 'Lighthouse A11y', value: '100 / 100' },
      ],
      imageKey: 'audio',
      repoUrl: 'https://github.com/sanuyugeeth/tone-bench',
      liveUrl: 'https://sanuyugeeth.github.io/tone-bench',
      featured: false,
      layoutSpan: 'standard',
    },
    {
      id: 'cobalt-queue',
      title: 'Cobalt Queue',
      category: 'Systems',
      year: 2025,
      role: 'Creator & Maintainer',
      summary:
        'A durable, zero-dependency background job scheduler built on WAL-mode SQLite for single-node apps.',
      description:
        'Not every web application needs a distributed message broker. Cobalt Queue gives small services reliable retries, exponential backoff, cron schedules, and dead-letter inspection backed by a single embedded SQLite file that deploys anywhere.',
      highlights: [
        'Guarantees at-least-once delivery with atomic lease claims and graceful shutdown recovery.',
        'Ships with a crisp terminal inspector and Prometheus-compatible metrics endpoint.',
        'Battle-tested with deterministic simulation tests covering crash and clock-skew scenarios.',
      ],
      stack: ['Rust', 'SQLite', 'Tokio', 'GitHub Actions'],
      outcomes: [
        { label: 'Sustained rate', value: '14k jobs / sec' },
        { label: 'GitHub stars', value: '620 stars' },
        { label: 'Memory footprint', value: '11 MB RSS' },
      ],
      imageKey: 'engine',
      repoUrl: 'https://github.com/sanuyugeeth/cobalt-queue',
      liveUrl: '',
      featured: false,
      layoutSpan: 'wide',
    },
    {
      id: 'folio-press',
      title: 'Folio Press',
      category: 'Open Source',
      year: 2024,
      role: 'Author',
      summary:
        'A minimalist Markdown-to-static-monograph publishing tool tuned for long-form essays and GitHub Pages.',
      description:
        'Folio Press strips blogging frameworks down to essentials: drop Markdown essays into a folder, push to GitHub, and ship an impeccably typeset static site with instant client-side search, reading-time estimation, and RSS generation.',
      highlights: [
        'Built-in typographic rhythm presets with print stylesheet support out of the box.',
        'Zero client-side hydration overhead for pure essay pages with optional interactive footnotes.',
        'Includes a ready-to-use GitHub Actions workflow template for custom domain deployments.',
      ],
      stack: ['TypeScript', 'Node.js', 'Markdown', 'RSS'],
      outcomes: [
        { label: 'npm installs', value: '11.8k total' },
        { label: 'Build time', value: '0.4s / 100 posts' },
        { label: 'Bundle JS', value: '6 KB optional' },
      ],
      imageKey: 'reader',
      repoUrl: 'https://github.com/sanuyugeeth/folio-press',
      liveUrl: 'https://sanuyugeeth.github.io/folio-press',
      featured: false,
      layoutSpan: 'standard',
    },
    {
      id: 'grid-tokens',
      title: 'Grid & Token CLI',
      category: 'Open Source',
      year: 2024,
      role: 'Author',
      summary:
        'A lightweight design-token compiler that outputs synchronized CSS custom properties and Tailwind configs.',
      description:
        'Grid & Token keeps design specs and engineering code aligned without heavy enterprise plugins. Define spacing, type scales, and surface palettes once in JSON, then emit strict TypeScript constants, CSS variables, and contrast-audit reports during CI.',
      highlights: [
        'Automatically flags text/background pairings that fall below WCAG AA 4.5:1 contrast ratios.',
        'Generates diff-friendly outputs that integrate cleanly into pull request code reviews.',
        'Runs entirely offline with zero external API dependencies.',
      ],
      stack: ['TypeScript', 'esbuild', 'CSS Variables', 'WCAG'],
      outcomes: [
        { label: 'npm installs', value: '6.4k total' },
        { label: 'Audit checks', value: '42 contrast rules' },
        { label: 'CI runtime', value: '120 ms avg' },
      ],
      imageKey: 'schematic',
      repoUrl: 'https://github.com/sanuyugeeth/grid-tokens',
      liveUrl: '',
      featured: false,
      layoutSpan: 'standard',
    },
  ],
  experience: [
    {
      id: 'exp-northstar',
      period: '2024 — Present',
      role: 'Senior Software Engineer',
      company: 'Northstar Digital Systems',
      location: 'Remote',
      summary:
        'Leading frontend architecture and shared design systems across analytics web applications serving 80,000+ monthly active users.',
    },
    {
      id: 'exp-kestrel',
      period: '2022 — 2024',
      role: 'Full-Stack Product Engineer',
      company: 'Kestrel Labs',
      location: 'Colombo',
      summary:
        'Shipped customer billing workflows, API integrations, and automated deployment pipelines reducing release friction by half.',
    },
    {
      id: 'exp-harbor',
      period: '2020 — 2022',
      role: 'Software Engineer',
      company: 'Harbor Interactive',
      location: 'Colombo',
      summary:
        'Built responsive editorial web experiences, interactive data visualizations, and accessible component libraries for international clients.',
    },
  ],
  writing: [
    {
      id: 'static-sites-last',
      title: 'Why static sites still outlive most frameworks',
      date: 'March 2026',
      readTime: '5 min read',
      topic: 'Architecture',
      excerpt:
        'Lessons from keeping personal portfolios and technical documentation online with zero server maintenance on GitHub Pages.',
      paragraphs: [
        'Every few years the web engineering ecosystem invents a new rendering pipeline promising faster pages and simpler mental models. Yet the sites built ten years ago as plain HTML, CSS, and minimal JavaScript still load effortlessly today with zero broken dependencies.',
        'Hosting on GitHub Pages forces a healthy architectural constraint: every view, asset, and interaction must compile into predictable static files. That constraint eliminates cold starts, cuts operational risk to zero, and makes every route trivially cacheable around the world.',
        'When you do need dynamic conveniences—filtering a portfolio, previewing case studies, saving draft notes—client-side state and clean ES module imports handle the job smoothly without introducing database upkeep for a personal showcase.',
        'A reliable habit is using relative asset paths (`base: "./"` in Vite), committing an explicit GitHub Actions workflow, and keeping content decoupled in a single typed data file so updating your portfolio five years from now takes minutes instead of a rewrite.',
      ],
    },
    {
      id: 'quiet-interfaces',
      title: 'Designing quiet interfaces for heavy workflows',
      date: 'November 2025',
      readTime: '4 min read',
      topic: 'Design',
      excerpt:
        'Removing pill clutter, redundant borders, and visual noise so real data and project work stay front and center.',
      paragraphs: [
        'Software teams often add visual chrome whenever they feel uncertain about hierarchy: rounded badges on every tag, thick colored stripes next to paragraphs, nested cards inside bordered containers. The result forces readers to parse decoration before meaning.',
        'In practice, generous whitespace and subtle hairline rules outperform heavy container framing almost every time. Separating metadata with a simple middle dot lets the eye skim titles, categories, and years effortlessly without competing boxes.',
        'Reserve bold accent color strictly for the actions that move a workflow forward—a primary button, an active filter tab, a focused input ring. Everything else stays calm, high-contrast, and legible across lighting conditions.',
      ],
    },
    {
      id: 'sqlite-queues',
      title: 'Embedding durable job queues before reaching for Redis',
      date: 'August 2025',
      readTime: '6 min read',
      topic: 'Systems',
      excerpt:
        'Practical benchmarks and recovery patterns showing when WAL-mode SQLite handles background work cleanly on a single node.',
      paragraphs: [
        'Many early-stage products spin up separate queues, brokers, and workers before they reach even ten jobs per second. Every extra moving piece brings new monitoring burden, network timeouts, and deployment complexity.',
        'With write-ahead logging enabled and short transactional claims, SQLite sustains thousands of durable job writes per second on commodity SSD storage. Backups collapse into a single file snapshot.',
        'The right time to migrate to a distributed broker is when multiple independent host clusters actually contend for throughput—not on day one. Starting simple buys months of focus for the product itself.',
      ],
    },
  ],
};

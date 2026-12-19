// Real GitHub API snapshot captured on this date. No synthetic metrics are generated here.
export const FALLBACK_SNAPSHOT_DATE = '2026-11-29';

export const FALLBACK_REPOSITORIES = [
  {
    id: 10270250,
    name: 'react',
    owner: {
      login: 'react',
      avatar_url: 'https://avatars.githubusercontent.com/u/102812?v=4',
      html_url: 'https://github.com/react'
    },
    html_url: 'https://github.com/react/react',
    description: 'The library for web and native user interfaces.',
    stargazers_count: 252933,
    forks_count: 51901,
    language: 'JavaScript',
    updated_at: '2026-11-29T15:54:10Z',
    pushed_at: '2026-11-26T17:11:03Z',
    topics: ['declarative', 'frontend', 'javascript', 'library', 'react', 'ui']
  },
  {
    id: 41881900,
    name: 'vscode',
    owner: {
      login: 'microsoft',
      avatar_url: 'https://avatars.githubusercontent.com/u/6154722?v=4',
      html_url: 'https://github.com/microsoft'
    },
    html_url: 'https://github.com/microsoft/vscode',
    description: 'Visual Studio Code',
    stargazers_count: 195840,
    forks_count: 45635,
    language: 'TypeScript',
    updated_at: '2026-11-29T16:00:56Z',
    pushed_at: '2026-11-29T18:26:46Z',
    topics: ['editor', 'electron', 'microsoft', 'typescript', 'visual-studio-code']
  }
];

// Bookmarks saved before the snapshot refresh used this id for VS Code.
export const LEGACY_FALLBACK_IDS = {
  618585145: 41881900
};

// Explicit queries keep each category honest: the label is a topic, not a guess.
// Display labels live in i18n.js; this file only defines the GitHub query.
export const PRESET_TAGS = [
  { id: 'frontend', query: 'topic:frontend' },
  { id: 'backend', query: 'topic:backend' },
  { id: 'database', query: 'topic:database' },
  { id: 'ux', query: 'topic:user-experience' },
  { id: 'api', query: 'topic:api' },
  { id: 'ai', query: 'topic:ai' },
  { id: 'devtools', query: 'topic:developer-tools' },
  { id: 'learn', query: 'topic:education stars:>=100 archived:false' }
];

// Fallbacks for the daily picks. The article is an offline notice, not invented content.
export const DAILY_FALLBACK_ARTICLE = {
  id: null,
  title: 'dev.to is unavailable right now',
  description: "The daily article could not be loaded. Open dev.to to browse today's posts.",
  url: 'https://dev.to/',
  coverImage: '',
  tags: [],
  author: 'dev.to',
  publishedAt: '',
  sample: true
};

export const DAILY_FALLBACK_REPO = {
  ...FALLBACK_REPOSITORIES[0],
  sample: true
};

export const STAR_OPTIONS = [
  { value: 0 },
  { value: 10 },
  { value: 100 },
  { value: 1000 },
  { value: 5000 },
  { value: 10000 },
  { value: 50000 }
];

export const LANGUAGE_OPTIONS = [
  { value: 'all' },
  { value: 'javascript' },
  { value: 'html' },
  { value: 'css' },
  { value: 'python' },
  { value: 'typescript' },
  { value: 'java' },
  { value: 'c#' },
  { value: 'php' },
  { value: 'go' }
];

export const FALLBACK_REPOSITORIES = [
  {
    id: 10270250,
    name: 'react',
    full_name: 'facebook/react',
    owner: {
      login: 'facebook',
      avatar_url: 'https://avatars.githubusercontent.com/u/69631?v=4',
      html_url: 'https://github.com/facebook'
    },
    html_url: 'https://github.com/facebook/react',
    description: 'A declarative, efficient, and flexible JavaScript library for building user interfaces.',
    stargazers_count: 230000,
    forks_count: 45000,
    language: 'JavaScript',
    updated_at: '2026-11-01',
    topics: ['react', 'javascript', 'ui'],
    open_issues_count: 100,
    license: { spdx_id: 'MIT', name: 'MIT License' },
  },
  {
    id: 618585145,
    name: 'vscode',
    full_name: 'microsoft/vscode',
    owner: {
      login: 'microsoft',
      avatar_url: 'https://avatars.githubusercontent.com/u/6154722?v=4',
      html_url: 'https://github.com/microsoft'
    },
    html_url: 'https://github.com/microsoft/vscode',
    description: 'Visual Studio Code.',
    stargazers_count: 160000,
    forks_count: 25000,
    language: 'TypeScript',
    updated_at: '2026-11-01',
    topics: ['vscode', 'typescript', 'editor'],
    open_issues_count: 500,
    license: { spdx_id: 'MIT', name: 'MIT License' },
  }
];

export const PRESET_TAGS = [
  { id: 'frontend', label: 'Frontend' },
  { id: 'backend', label: 'Backend' },
  { id: 'database', label: 'Database' },
  { id: 'ux', label: 'UI/UX' },
  { id: 'api', label: 'APIs' },
  { id: 'ai', label: 'AI' },
  { id: 'devtools', label: 'DevTools' },
  { id: 'learn', label: 'Learn' },
];

export const STAR_OPTIONS = [
  { value: 0, label: 'All Stars' },
  { value: 1000, label: '1k+ Stars' },
  { value: 5000, label: '5k+ Stars' },
  { value: 10000, label: '10k+ Stars' },
  { value: 50000, label: '50k+ Stars' },
];

export const LANGUAGE_OPTIONS = [
  { value: 'all', label: 'All Languages' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'html', label: 'HTML' },
  { value: 'css', label: 'CSS' },
  { value: 'python', label: 'Python' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'java', label: 'Java' },
  { value: 'c#', label: 'C#' },
  { value: 'php', label: 'PHP' },
  { value: 'go', label: 'Go' },
];

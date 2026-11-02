import React, { useState, useEffect, useMemo, useRef } from 'react';

// Lightweight inline SVG icons (Zero extra dependencies)
function SearchIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

function StarIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

function ForkIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="18" r="3" />
      <circle cx="6" cy="6" r="3" />
      <circle cx="18" cy="6" r="3" />
      <path d="M18 9v2c0 .6-.4 1-1 1H7c-.6 0-1-.4-1-1V9" />
      <path d="M12 12v3" />
    </svg>
  );
}

function BookmarkIcon({ filled = false }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
    </svg>
  );
}

function ExternalLinkIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 3h6v6" />
      <path d="M10 14 21 3" />
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#6BCB77" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
      <line x1="16" x2="16" y1="2" y2="6" />
      <line x1="8" x2="8" y1="2" y2="6" />
      <line x1="3" x2="21" y1="10" y2="10" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

function TerminalIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="4 17 10 11 4 5" />
      <line x1="12" x2="20" y1="19" y2="19" />
    </svg>
  );
}

function GithubIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

function CodeIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </svg>
  );
}

// Fallback high-impact repositories
const FALLBACK_REPOSITORIES = [
  {
    id: 10270250,
    name: 'react',
    full_name: 'facebook/react',
    owner: {
      login: 'facebook',
      avatar_url: 'https://avatars.githubusercontent.com/u/69631?v=4',
      html_url: 'https://github.com/facebook',
    },
    html_url: 'https://github.com/facebook/react',
    description: 'The library for web and native user interfaces.',
    stargazers_count: 232000,
    forks_count: 46500,
    language: 'JavaScript',
    updated_at: '2026-10-30T14:20:00Z',
    topics: ['declarative', 'frontend', 'javascript', 'react', 'ui'],
    open_issues_count: 1420,
    license: { spdx_id: 'MIT', name: 'MIT License' },
  },
  {
    id: 86450689,
    name: 'developer-roadmap',
    full_name: 'kamranahmedse/developer-roadmap',
    owner: {
      login: 'kamranahmedse',
      avatar_url: 'https://avatars.githubusercontent.com/u/4921183?v=4',
      html_url: 'https://github.com/kamranahmedse',
    },
    html_url: 'https://github.com/kamranahmedse/developer-roadmap',
    description: 'Interactive roadmaps, guides and other educational content to help developers grow in their careers.',
    stargazers_count: 295000,
    forks_count: 38200,
    language: 'TypeScript',
    updated_at: '2026-10-31T18:30:00Z',
    topics: ['roadmap', 'education', 'learn', 'web', 'frontend', 'backend'],
    open_issues_count: 650,
    license: { spdx_id: 'CC-BY-NC-SA-4.0', name: 'CC BY-NC-SA 4.0' },
  },
  {
    id: 228965042,
    name: 'excalidraw',
    full_name: 'excalidraw/excalidraw',
    owner: {
      login: 'excalidraw',
      avatar_url: 'https://avatars.githubusercontent.com/u/62112715?v=4',
      html_url: 'https://github.com/excalidraw',
    },
    html_url: 'https://github.com/excalidraw/excalidraw',
    description: 'Virtual whiteboard for sketching hand-drawn like diagrams.',
    stargazers_count: 91400,
    forks_count: 9100,
    language: 'TypeScript',
    updated_at: '2026-10-31T09:15:00Z',
    topics: ['canvas', 'collaboration', 'diagrams', 'drawing', 'ux'],
    open_issues_count: 320,
    license: { spdx_id: 'MIT', name: 'MIT License' },
  },
  {
    id: 618585145,
    name: 'ui',
    full_name: 'shadcn-ui/ui',
    owner: {
      login: 'shadcn-ui',
      avatar_url: 'https://avatars.githubusercontent.com/u/139895814?v=4',
      html_url: 'https://github.com/shadcn-ui',
    },
    html_url: 'https://github.com/shadcn-ui/ui',
    description: 'A set of beautifully-designed, accessible components and a code distribution platform.',
    stargazers_count: 84300,
    forks_count: 7300,
    language: 'TypeScript',
    updated_at: '2026-10-31T12:00:00Z',
    topics: ['components', 'design-system', 'react', 'tailwind', 'ux'],
    open_issues_count: 190,
    license: { spdx_id: 'MIT', name: 'MIT License' },
  },
  {
    id: 200927702,
    name: 'supabase',
    full_name: 'supabase/supabase',
    owner: {
      login: 'supabase',
      avatar_url: 'https://avatars.githubusercontent.com/u/54469796?v=4',
      html_url: 'https://github.com/supabase',
    },
    html_url: 'https://github.com/supabase/supabase',
    description: 'The open source Firebase alternative. Supabase gives you a dedicated Postgres database.',
    stargazers_count: 76800,
    forks_count: 6200,
    language: 'TypeScript',
    updated_at: '2026-10-30T18:40:00Z',
    topics: ['backend', 'database', 'firebase', 'postgres', 'storage'],
    open_issues_count: 450,
    license: { spdx_id: 'Apache-2.0', name: 'Apache License 2.0' },
  },
  {
    id: 541484210,
    name: 'tldraw',
    full_name: 'tldraw/tldraw',
    owner: {
      login: 'tldraw',
      avatar_url: 'https://avatars.githubusercontent.com/u/89467812?v=4',
      html_url: 'https://github.com/tldraw',
    },
    html_url: 'https://github.com/tldraw/tldraw',
    description: 'A very good library for creating infinite canvas experiences in React.',
    stargazers_count: 42100,
    forks_count: 2800,
    language: 'TypeScript',
    updated_at: '2026-10-31T08:30:00Z',
    topics: ['canvas', 'creative-tools', 'react', 'ux', 'web'],
    open_issues_count: 110,
    license: { spdx_id: 'Other', name: 'Custom' },
  },
  {
    id: 728080345,
    name: 'vllm',
    full_name: 'vllm-project/vllm',
    owner: {
      login: 'vllm-project',
      avatar_url: 'https://avatars.githubusercontent.com/u/137785465?v=4',
      html_url: 'https://github.com/vllm-project',
    },
    html_url: 'https://github.com/vllm-project/vllm',
    description: 'A high-throughput and memory-efficient inference engine for LLMs.',
    stargazers_count: 38900,
    forks_count: 5400,
    language: 'Python',
    updated_at: '2026-10-31T15:22:00Z',
    topics: ['ai', 'cuda', 'llm', 'inference', 'backend'],
    open_issues_count: 620,
    license: { spdx_id: 'Apache-2.0', name: 'Apache License 2.0' },
  },
  {
    id: 10639145,
    name: 'tailwindcss',
    full_name: 'tailwindlabs/tailwindcss',
    owner: {
      login: 'tailwindlabs',
      avatar_url: 'https://avatars.githubusercontent.com/u/67109815?v=4',
      html_url: 'https://github.com/tailwindlabs',
    },
    html_url: 'https://github.com/tailwindlabs/tailwindcss',
    description: 'A utility-first CSS framework for rapid UI development.',
    stargazers_count: 85200,
    forks_count: 4200,
    language: 'TypeScript',
    updated_at: '2026-10-30T17:10:00Z',
    topics: ['css', 'frontend', 'tailwind', 'ux', 'web'],
    open_issues_count: 85,
    license: { spdx_id: 'MIT', name: 'MIT License' },
  },
  {
    id: 31792824,
    name: 'rust',
    full_name: 'rust-lang/rust',
    owner: {
      login: 'rust-lang',
      avatar_url: 'https://avatars.githubusercontent.com/u/5430905?v=4',
      html_url: 'https://github.com/rust-lang',
    },
    html_url: 'https://github.com/rust-lang/rust',
    description: 'Empowering everyone to build reliable and efficient software.',
    stargazers_count: 98700,
    forks_count: 12500,
    language: 'Rust',
    updated_at: '2026-10-31T17:00:00Z',
    topics: ['compiler', 'language', 'rust', 'systems'],
    open_issues_count: 9800,
    license: { spdx_id: 'MIT', name: 'MIT License' },
  }
];

const PRESET_TAGS = [
  { id: 'frontend', label: 'Frontend' },
  { id: 'backend', label: 'Backend' },
  { id: 'database', label: 'Database' },
  { id: 'ux', label: 'UI/UX' },
  { id: 'api', label: 'APIs' },
  { id: 'ai', label: 'AI' },
  { id: 'devtools', label: 'DevTools' },
  { id: 'learn', label: 'Learn' },
];

const STAR_OPTIONS = [
  { value: 0, label: 'All Stars' },
  { value: 1000, label: '1k+ Stars' },
  { value: 5000, label: '5k+ Stars' },
  { value: 10000, label: '10k+ Stars' },
  { value: 50000, label: '50k+ Stars' },
];

// Ranking from Stack Overflow 2026 Developer Survey
const LANGUAGE_OPTIONS = [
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

// Bookmarks persistence
const BOOKMARKS_STORAGE_KEY = 'opy_bookmarks';
const BOOKMARKS_STORAGE_VERSION = 1;

// Accepts the legacy format (array of ids) and the versioned format ({ version, ids }).
function parseStoredBookmarks(raw) {
  if (!raw) return [];

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }

  const ids = Array.isArray(parsed)
    ? parsed
    : parsed && Array.isArray(parsed.ids)
      ? parsed.ids
      : null;

  if (!ids) return [];

  const seen = new Set();
  const valid = [];

  for (const entry of ids) {
    const id =
      typeof entry === 'number'
        ? entry
        : typeof entry === 'string'
          ? Number(entry)
          : NaN;

    if (!Number.isInteger(id) || id <= 0 || seen.has(id)) continue;
    seen.add(id);
    valid.push(id);
  }

  return valid;
}

function readStoredBookmarks() {
  try {
    return parseStoredBookmarks(localStorage.getItem(BOOKMARKS_STORAGE_KEY));
  } catch {
    return [];
  }
}

function writeStoredBookmarks(ids) {
  try {
    localStorage.setItem(
      BOOKMARKS_STORAGE_KEY,
      JSON.stringify({ version: BOOKMARKS_STORAGE_VERSION, ids })
    );
  } catch (err) {
    console.warn('Could not persist bookmarks:', err);
  }
}

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('all');
  const [minStars, setMinStars] = useState(0);
  const [repositories, setRepositories] = useState(FALLBACK_REPOSITORIES);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRepo, setSelectedRepo] = useState(null);
  const [onlyBookmarks, setOnlyBookmarks] = useState(false);
  const [copiedClone, setCopiedClone] = useState(false);
  const [apiNotice, setApiNotice] = useState(null);
  const searchControllerRef = useRef(null);
  const searchTokenRef = useRef(0);
  const debounceTimerRef = useRef(null);

  // LocalStorage bookmarks
  const [bookmarks, setBookmarks] = useState(readStoredBookmarks);

  // Persist outside the state updater so the updater stays pure.
  useEffect(() => {
    writeStoredBookmarks(bookmarks);
  }, [bookmarks]);

  const toggleBookmark = (id) => {
    if (!Number.isInteger(id) || id <= 0) return;
    setBookmarks(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
  };

  // Manage Modal Focus and Escape Key
  useEffect(() => {
    if (!selectedRepo) return;

    const previousActiveElement = document.activeElement;
    
    // Trap focus/escape
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedRepo(null);
    };

    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleKeyDown);
      if (previousActiveElement) previousActiveElement.focus();
    };
  }, [selectedRepo]);
  const fetchGitHubRepos = async (queryTerm, tagTerm, langTerm, starsTerm, signal, token) => {
    const isStale = () => token !== searchTokenRef.current;

    setIsLoading(true);
    setApiNotice(null);

    const queryParts = [];

    if (queryTerm.trim()) {
      queryParts.push(queryTerm.trim());
    }

    if (tagTerm && tagTerm !== 'all' && tagTerm.trim() !== '') {
      if (tagTerm === 'learn') {
        queryParts.push('topic:education');
      } else {
        queryParts.push(`topic:${tagTerm}`);
      }
    }

    if (langTerm && langTerm !== 'all') {
      queryParts.push(`language:${langTerm}`);
    }

    if (starsTerm > 0) {
      queryParts.push(`stars:>=${starsTerm}`);
    } else if (queryParts.length === 0) {
      queryParts.push('stars:>1000');
    }

    const q = queryParts.join(' ');
    const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(q)}&sort=stars&order=desc&per_page=30`;

    try {
      const res = await fetch(url, {
        signal,
        headers: {
          Accept: 'application/vnd.github.v3+json',
        },
      });

      if (isStale()) return;

      if (!res.ok) {
        if (res.status === 403 || res.status === 429) {
          setApiNotice('GitHub API Rate Limit alcanzado. Mostrando dataset local.');
        } else {
          setApiNotice(`GitHub API (${res.status}). Mostrando proyectos offline.`);
        }
        return;
      }

      const data = await res.json();

      if (isStale()) return;

      if (data.items && Array.isArray(data.items) && data.items.length > 0) {
        setRepositories(data.items);
      } else {
        setRepositories([]);
      }
    } catch (err) {
      if (err.name === 'AbortError') return;
      if (isStale()) return;
      console.warn('Network issue fetching GitHub repos:', err);
      setApiNotice('Sin conexión a GitHub API. Mostrando datos locales.');
    } finally {
      if (!isStale()) {
        setIsLoading(false);
      }
    }
  };

  // Single entry point for every search: owns the AbortController and the request token.
  const runSearch = (queryTerm, tagTerm, langTerm, starsTerm, { debounce = 0 } = {}) => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }

    const execute = () => {
      debounceTimerRef.current = null;

      if (searchControllerRef.current) {
        searchControllerRef.current.abort();
      }

      const controller = new AbortController();
      searchControllerRef.current = controller;
      const token = ++searchTokenRef.current;

      fetchGitHubRepos(queryTerm, tagTerm, langTerm, starsTerm, controller.signal, token);
    };

    if (debounce > 0) {
      debounceTimerRef.current = setTimeout(execute, debounce);
    } else {
      execute();
    }
  };

  // Initial load
  useEffect(() => {
    runSearch('', selectedTag, selectedLanguage, minStars);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
      if (searchControllerRef.current) {
        searchControllerRef.current.abort();
      }
    };
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    runSearch(searchQuery, selectedTag, selectedLanguage, minStars);
  };

  const handleTagChange = (tagId) => {
    const nextTag = selectedTag === tagId ? '' : tagId;
    setSelectedTag(nextTag);
    runSearch(searchQuery, nextTag, selectedLanguage, minStars, { debounce: 350 });
  };

  const handleLanguageChange = (lang) => {
    setSelectedLanguage(lang);
    runSearch(searchQuery, selectedTag, lang, minStars, { debounce: 350 });
  };

  const handleStarsChange = (stars) => {
    setMinStars(stars);
    runSearch(searchQuery, selectedTag, selectedLanguage, stars, { debounce: 350 });
  };

  // Filtered repositories based on bookmark filter
  const displayedRepos = useMemo(() => {
    if (onlyBookmarks) {
      return repositories.filter(r => bookmarks.includes(r.id));
    }
    return repositories;
  }, [repositories, onlyBookmarks, bookmarks]);

  const copyCloneCommand = async (gitUrl) => {
    try {
      await navigator.clipboard.writeText(`git clone ${gitUrl}.git`);
      setCopiedClone(true);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  useEffect(() => {
    if (copiedClone) {
      const timer = setTimeout(() => setCopiedClone(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [copiedClone]);

  const formatNumber = (num) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'k';
    return num.toString();
  };

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return 'Recent';
    }
  };

  return (
    <div className="page-wrapper">
      <main className="main-frame">
        {/* Header */}
        <header className="app-header">
          <div className="brand-block">
            <div className="logo-row">
              <span className="logo-badge">OPY</span>
              <h1 className="app-title">Find, Fork, Build.</h1>
            </div>
            <p className="app-subtitle">
              Find open-source projects for web development on GitHub.{' '}
              <span style={{ color: 'var(--text-dim)' }}>by </span>
              <a
                href="https://github.com/Gergmdev"
                target="_blank"
                rel="noopener noreferrer"
                className="author-link"
              >
                Gergmdev.
              </a>
            </p>
          </div>

          <button
            type="button"
            onClick={() => setOnlyBookmarks(!onlyBookmarks)}
            className={`btn-bookmark-counter ${onlyBookmarks ? 'active' : ''}`}
            title={onlyBookmarks ? 'Ver todos los repositorios' : 'Ver repositorios guardados'}
            aria-label="Ver marcadores guardados"
          >
            <BookmarkIcon filled={onlyBookmarks} />
            <span>{bookmarks.length}</span>
          </button>
        </header>

        {/* Search Input Bar */}
        <form onSubmit={handleSearchSubmit} className="search-form">
          <div className="search-input-wrap">
            <span className="search-icon">
              <SearchIcon />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search projects..."
              className="search-input"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  runSearch('', selectedTag, selectedLanguage, minStars);
                }}
                className="btn-clear-search"
                aria-label="Clear search"
              >
                <CloseIcon />
              </button>
            )}
          </div>
          <button type="submit" disabled={isLoading} className="btn-search">
            {isLoading ? <div className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} /> : <span>SEARCH</span>}
          </button>
        </form>

        {/* Dropdowns Grid (Stars and Languages) */}
        <div className="filters-grid">
          <div className="custom-select-wrap">
            <select
              value={minStars}
              onChange={e => handleStarsChange(Number(e.target.value))}
              aria-label="Filter by stars"
              className="custom-select"
            >
              {STAR_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <span className="select-arrow">▼</span>
          </div>

          <div className="custom-select-wrap">
            <select
              value={selectedLanguage}
              onChange={e => handleLanguageChange(e.target.value)}
              aria-label="Filter by programming language"
              className="custom-select"
            >
              {LANGUAGE_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <span className="select-arrow">▼</span>
          </div>
        </div>

        {/* Context Chips Carousel */}
        <div className="chips-row">
          {PRESET_TAGS.map(tag => {
            const isActive = selectedTag === tag.id;
            return (
              <button
                key={tag.id}
                type="button"
                onClick={() => handleTagChange(tag.id)}
                className={`chip-btn ${isActive ? 'active' : ''}`}
              >
                {tag.label}
              </button>
            );
          })}
        </div>

        {/* API Limit Notice */}
        <div aria-live="polite">
          {apiNotice && (
            <div className="notice-banner">
              <span>{apiNotice}</span>
              <button
                type="button"
                onClick={() => setApiNotice(null)}
                style={{ background: 'transparent', border: 'none', color: 'inherit', cursor: 'pointer' }}
                aria-label="Close notice"
              >
                <CloseIcon />
              </button>
            </div>
          )}
        </div>

        {/* Active Bookmarks Bar */}
        {onlyBookmarks && (
          <div className="bookmarks-bar">
            <span className="bookmarks-bar-title">
              <BookmarkIcon filled={true} />
              Showing Bookmarks ({displayedRepos.length})
            </span>
            <button
              type="button"
              onClick={() => setOnlyBookmarks(false)}
              className="btn-show-all"
            >
              Show all projects
            </button>
          </div>
        )}

        {/* Repositories Grid */}
        <div className="repos-container">
          {isLoading ? (
            <div className="state-box">
              <div className="spinner" />
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--violet-light)', letterSpacing: 1 }}>
                LOADING PROJECTS...
              </span>
            </div>
          ) : displayedRepos.length === 0 ? (
            <div className="state-box empty-box">
              <CodeIcon />
              <h2 className="empty-title">
                {onlyBookmarks ? 'No saved repositories yet' : 'No projects found'}
              </h2>
              <p className="empty-text">
                {onlyBookmarks
                  ? 'Click the bookmark icon on any card to save it.'
                  : 'Try adjusting your search terms or language filter.'}
              </p>
            </div>
          ) : (
            <div className="repos-grid">
              {displayedRepos.map(repo => {
                const isBookmarked = bookmarks.includes(repo.id);

                return (
                  <article
                    key={repo.id}
                    onClick={() => setSelectedRepo(repo)}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelectedRepo(repo); } }}
                    className="project-card"
                    role="button"
                    tabIndex="0"
                    aria-label={`View details for ${repo.name}`}
                  >
                    <div>
                      <div className="card-top">
                        <div className="card-identity">
                          <img
                            src={repo.owner.avatar_url}
                            alt={repo.owner.login}
                            className="card-avatar"
                            loading="lazy"
                          />
                          <div className="card-names">
                            <span className="card-owner">
                              {repo.owner.login} /
                            </span>
                            <h2 className="card-repo-name">
                              {repo.name}
                            </h2>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleBookmark(repo.id);
                          }}
                          className={`btn-card-bookmark ${isBookmarked ? 'bookmarked' : ''}`}
                          aria-label={isBookmarked ? `Remove ${repo.name} from bookmarks` : `Bookmark ${repo.name}`}
                          aria-pressed={isBookmarked}
                        >
                          <BookmarkIcon filled={isBookmarked} />
                        </button>
                      </div>

                      <p className="card-description">
                        {repo.description || 'No description provided.'}
                      </p>
                    </div>

                    <div className="card-bottom">
                      <div className="card-stats">
                        {repo.language && (
                          <span className="stat-item lang">
                            <span className="lang-dot" />
                            {repo.language}
                          </span>
                        )}

                        <span className="stat-item stars">
                          <StarIcon />
                          {formatNumber(repo.stargazers_count)}
                        </span>

                        <span className="stat-item forks">
                          <ForkIcon />
                          {formatNumber(repo.forks_count)}
                        </span>
                      </div>

                      <span className="card-date">
                        <CalendarIcon />
                        {formatDate(repo.updated_at)}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="app-footer">
          <span>OPY — Open-Source Browser</span>
          <span>
            by{' '}
            <a
              href="https://github.com/Gergmdev"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-link"
            >
              @Gergmdev
            </a>
          </span>
        </footer>
      </main>

      {/* In-App Detail Modal Popup */}
      {selectedRepo && (
        <div
          className="modal-backdrop"
          onClick={() => setSelectedRepo(null)}
        >
          <div
            className="modal-box"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-repo-title"
            onClick={e => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="modal-header">
              <div className="modal-author-row">
                <img
                  src={selectedRepo.owner.avatar_url}
                  alt={selectedRepo.owner.login}
                  className="modal-avatar"
                />
                <div style={{ minWidth: 0 }}>
                  <a
                    href={selectedRepo.owner.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="card-owner"
                  >
                    @{selectedRepo.owner.login}
                  </a>
                  <h3 id="modal-repo-title" className="modal-repo-title">
                    {selectedRepo.name}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedRepo(null)}
                className="btn-modal-close"
                title="Cerrar"
                aria-label="Cerrar"
              >
                <CloseIcon />
              </button>
            </div>

            {/* Description */}
            <p className="modal-desc">
              {selectedRepo.description || 'No detailed description available for this project.'}
            </p>

            {/* Stats Grid */}
            <div className="modal-stats-grid">
              <div className="modal-stat-card">
                <span className="modal-stat-label">Stars</span>
                <span className="modal-stat-val stars">
                  <StarIcon />
                  {formatNumber(selectedRepo.stargazers_count)}
                </span>
              </div>

              <div className="modal-stat-card">
                <span className="modal-stat-label">Forks</span>
                <span className="modal-stat-val forks">
                  <ForkIcon />
                  {formatNumber(selectedRepo.forks_count)}
                </span>
              </div>

              <div className="modal-stat-card">
                <span className="modal-stat-label">Language</span>
                <span className="modal-stat-val lang" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {selectedRepo.language || 'N/A'}
                </span>
              </div>
            </div>

            {/* Git Clone Box */}
            <div className="clone-box">
              <span className="clone-title">
                <TerminalIcon />
                Clone repository:
              </span>
              <div className="clone-input-row">
                <code className="clone-command">
                  git clone {selectedRepo.html_url}.git
                </code>
                <button
                  type="button"
                  onClick={() => copyCloneCommand(selectedRepo.html_url)}
                  className="btn-clone-copy"
                >
                  {copiedClone ? <CheckIcon /> : <CopyIcon />}
                  <span>{copiedClone ? 'COPIED' : 'COPY'}</span>
                </button>
              </div>
            </div>

            {/* Topics */}
            {selectedRepo.topics && selectedRepo.topics.length > 0 && (
              <div className="topics-row">
                {selectedRepo.topics.slice(0, 8).map(topic => (
                  <span key={topic} className="topic-badge">
                    #{topic}
                  </span>
                ))}
              </div>
            )}

            {/* Modal Actions */}
            <div className="modal-actions">
              <button
                type="button"
                onClick={() => toggleBookmark(selectedRepo.id)}
                className={`btn-modal-bookmark ${bookmarks.includes(selectedRepo.id) ? 'active' : ''}`}
              >
                <BookmarkIcon filled={bookmarks.includes(selectedRepo.id)} />
                <span>{bookmarks.includes(selectedRepo.id) ? 'BOOKMARKED' : 'BOOKMARK'}</span>
              </button>

              <a
                href={selectedRepo.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-modal-github"
              >
                <GithubIcon />
                <span>VISIT GITHUB</span>
                <ExternalLinkIcon />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

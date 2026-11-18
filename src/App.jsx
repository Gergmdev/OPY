import { RepoCard } from './components/RepoCard';
import { RepoModal } from './components/RepoModal';
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { FALLBACK_REPOSITORIES, PRESET_TAGS, STAR_OPTIONS, LANGUAGE_OPTIONS } from './constants';
import { SearchIcon, StarIcon, ForkIcon, BookmarkIcon, ExternalLinkIcon, CopyIcon, CheckIcon, CalendarIcon, CloseIcon, TerminalIcon, GithubIcon, CodeIcon, WorldIcon } from './components/Icons';
import { dict } from './i18n';

// Bookmarks persistence
const BOOKMARKS_STORAGE_KEY = 'opy_bookmarks';
const BOOKMARKS_STORAGE_VERSION = 1;

// Accepts the legacy format (array of ids) and the versioned format ({ version, ids }).
export function parseStoredBookmarks(raw) {
  if (!raw) return [];

  let parsed;

  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }

  // Support legacy arrays and the current versioned format.
  let rawItems = [];

  if (Array.isArray(parsed)) {
    rawItems = parsed;
  } else if (
    parsed &&
    parsed.version === BOOKMARKS_STORAGE_VERSION &&
    Array.isArray(parsed.ids)
  ) {
    rawItems = parsed.ids;
  } else {
    return [];
  }

  const validBookmarks = [];
  const unrecoverableIds = [];
  const seen = new Set();

  for (const entry of rawItems) {
    let snapshot = null;
    let id = null;

    // Full repository snapshot.
    if (entry && typeof entry === 'object') {
      const validSnapshot =
        Number.isSafeInteger(entry.id) &&
        entry.id > 0 &&
        typeof entry.name === 'string' &&
        entry.name.trim().length > 0 &&
        typeof entry.html_url === 'string' &&
        entry.html_url.length > 0 &&
        entry.owner &&
        typeof entry.owner.login === 'string' &&
        entry.owner.login.length > 0 &&
        typeof entry.owner.avatar_url === 'string' &&
        entry.owner.avatar_url.length > 0 &&
        typeof entry.owner.html_url === 'string' &&
        entry.owner.html_url.length > 0 &&
        Number.isFinite(entry.stargazers_count) &&
        Number.isFinite(entry.forks_count) &&
        typeof entry.updated_at === 'string' &&
        (entry.topics === undefined || Array.isArray(entry.topics));

      if (validSnapshot) {
        snapshot = entry;
        id = entry.id;
      }
    } else {
      // Legacy numeric IDs.
      const numericId =
        typeof entry === 'number'
          ? entry
          : typeof entry === 'string' && entry.trim() !== ''
            ? Number(entry)
            : NaN;

      if (Number.isSafeInteger(numericId) && numericId > 0) {
        const fallback = FALLBACK_REPOSITORIES.find(
          repo => repo.id === numericId
        );

        if (fallback) {
          snapshot = fallback;
          id = numericId;
        } else {
          unrecoverableIds.push(numericId);
        }
      }
    }

    // Avoid duplicate bookmarks.
    if (snapshot && !seen.has(id)) {
      seen.add(id);
      validBookmarks.push(snapshot);
    }
  }

  if (unrecoverableIds.length > 0) {
    console.warn(
      'The following bookmark IDs could not be recovered:',
      unrecoverableIds
    );
  }

  return validBookmarks;
}

export function readStoredBookmarks() {
  try {
    return parseStoredBookmarks(localStorage.getItem(BOOKMARKS_STORAGE_KEY));
  } catch {
    return [];
  }
}

export function writeStoredBookmarks(bookmarks) {
  try {
    localStorage.setItem(
      BOOKMARKS_STORAGE_KEY,
      JSON.stringify({
        version: BOOKMARKS_STORAGE_VERSION,
        ids: bookmarks
      })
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
  const [lang, setLang] = useState('en');
  const t = dict[lang];

  const searchControllerRef = useRef(null);
  const searchTokenRef = useRef(0);
  const debounceTimerRef = useRef(null);
  const modalRef = useRef(null);

  // LocalStorage bookmarks
  const [bookmarks, setBookmarks] = useState(readStoredBookmarks);
  const [isUsingFallback, setIsUsingFallback] = useState(true);

  // Persist outside the state updater so the updater stays pure.
  useEffect(() => {
    writeStoredBookmarks(bookmarks);
  }, [bookmarks]);

  const toggleBookmark = (repo) => {
    setBookmarks(prev => {
      const exists = prev.some(b => b.id === repo.id);
      return exists
        ? prev.filter(x => x.id !== repo.id)
        : [...prev, repo];
    });
  };

  // Manage Modal Focus, Focus Trap and Escape Key
  useEffect(() => {
    if (!selectedRepo) return;

    const previousActiveElement = document.activeElement;
    const previousBodyOverflow = document.body.style.overflow;
    const modal = modalRef.current;

    const getFocusableElements = () => {
      if (!modal) return [];

      return Array.from(
        modal.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
    };

    document.body.style.overflow = 'hidden';

    const focusableElements = getFocusableElements();

    if (focusableElements.length > 0) {
      focusableElements[0].focus();
    } else {
      modal?.focus();
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setSelectedRepo(null);
        return;
      }

      if (e.key !== 'Tab') return;

      const elements = getFocusableElements();

      if (elements.length === 0) {
        e.preventDefault();
        modal?.focus();
        return;
      }

      const firstElement = elements[0];
      const lastElement = elements[elements.length - 1];

      if (e.shiftKey && document.activeElement === firstElement) {
        e.preventDefault();
        lastElement.focus();
      } else if (!e.shiftKey && document.activeElement === lastElement) {
        e.preventDefault();
        firstElement.focus();
      } else if (!modal.contains(document.activeElement)) {
        e.preventDefault();
        (e.shiftKey ? lastElement : firstElement).focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.removeEventListener('keydown', handleKeyDown);

      if (previousActiveElement?.isConnected) {
        previousActiveElement.focus();
      }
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
        const source = isUsingFallback ? 'Showing local featured repositories' : 'Displaying latest results';

        if (res.status === 429) {
          setApiNotice(`Rate limit reached. ${source}.`);
        } else if (res.status === 403) {
          setApiNotice(`API access forbidden. ${source}.`);
        } else {
          setApiNotice(`GitHub API error (${res.status}). ${source}.`);
        }

        return;
      }

      const data = await res.json();

      if (isStale()) return;

      if (data.items && Array.isArray(data.items) && data.items.length > 0) {
        setRepositories(data.items);
        setIsUsingFallback(false);
        setApiNotice(null);
      } else {
        // Even if empty result, we treat as successful search but no items.
        setIsUsingFallback(false);
        setRepositories([]);
        setApiNotice(null);
      }
    } catch (err) {
      if (err.name === 'AbortError') return;
      if (isStale()) return;

      console.warn('Network issue fetching GitHub repos:', err);

      const source = isUsingFallback ? 'Showing local featured repositories' : 'Displaying latest results';
      setApiNotice(`Connection issue. ${source}.`);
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
      return bookmarks;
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

      if (Number.isNaN(date.getTime())) {
        return 'Recent';
      }

      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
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
              <h1 className="app-title">{t.brand}</h1>
            </div>
            <p className="app-subtitle">
              {t.subtitle}{' '}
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

          <div className="bookmark-actions">
            <button
              type="button"
              onClick={() => setLang(prev => prev === 'en' ? 'es' : 'en')}
              className={`btn-bookmark-counter ${lang === 'es' ? 'active' : ''}`}
              aria-label="Cambiar idioma"
              title="Cambiar idioma"
            >
              <WorldIcon />
            </button>
            <button
              type="button"
              onClick={() => setOnlyBookmarks(!onlyBookmarks)}
              className={`btn-bookmark-counter ${onlyBookmarks ? 'active' : ''}`}
              title={onlyBookmarks ? t.showAll : 'Ver repositorios guardados'}
              aria-label="Ver marcadores guardados"
            >
              <BookmarkIcon filled={onlyBookmarks} />
              <span>{bookmarks.length}</span>
            </button>
          </div>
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
              placeholder={t.searchPlaceholder}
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
            {isLoading ? <div className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} /> : <span>{t.searchBtn}</span>}
          </button>
        </form>

        {/* Dropdowns Grid (Stars and Languages) */}
        <div className="filters-grid">
          <div className="custom-select-wrap">
            <select
              value={minStars}
              onChange={e => handleStarsChange(Number(e.target.value))}
              aria-label={t.starFilter}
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
              {t.showAll}
            </button>
          </div>
        )}

        {/* Repositories Grid */}
        <div className="repos-container">
          {isLoading ? (
            <div className="state-box">
              <div className="spinner" />
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--violet-light)', letterSpacing: 1 }}>
                {t.loading}
              </span>
            </div>
          ) : displayedRepos.length === 0 ? (
            <div className="state-box empty-box">
              <CodeIcon />
              <h2 className="empty-title">
                {onlyBookmarks ? t.noSaved : t.noRepos}
              </h2>
              <p className="empty-text">
                {onlyBookmarks
                  ? t.bookmarkEmpty
                  : t.emptyDesc}
              </p>
            </div>
          ) : (
            <div className="repos-grid">
              {displayedRepos.map(repo => (
                <RepoCard
                  key={repo.id}
                  repo={repo}
                  isBookmarked={bookmarks.some(b => b.id === repo.id)}
                  toggleBookmark={toggleBookmark}
                  setSelectedRepo={setSelectedRepo}
                  formatNumber={formatNumber}
                  formatDate={formatDate}
                />
              ))}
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
        <RepoModal
          modalRef={modalRef}
          selectedRepo={selectedRepo}
          bookmarks={bookmarks}
          toggleBookmark={toggleBookmark}
          setSelectedRepo={setSelectedRepo}
          formatNumber={formatNumber}
          copiedClone={copiedClone}
          copyCloneCommand={copyCloneCommand}
        />
      )}
    </div>
  );
}

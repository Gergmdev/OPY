import { RepoCard } from './components/RepoCard';
import { RepoModal } from './components/RepoModal';
import { DailyStrip } from './components/DailyStrip';
import { ArticleModal } from './components/ArticleModal';
import { readDailyCache, writeDailyCache, fetchDailyArticle, fetchDailyRepo } from './daily';
import { useState, useEffect, useMemo, useRef } from 'react';
import {
  FALLBACK_REPOSITORIES,
  FALLBACK_SNAPSHOT_DATE,
  LEGACY_FALLBACK_IDS,
  PRESET_TAGS,
  STAR_OPTIONS,
  LANGUAGE_OPTIONS
} from './constants';
import { SearchIcon, BookmarkIcon, CloseIcon, CodeIcon, WorldIcon } from './components/Icons';
import { dict } from './i18n';

const DISCOVERY_DAYS = 30;
const DISCOVERY_MIN_STARS = 1000;

// Default discovery favors established, recently pushed projects over the all-time star leaderboard.
export function buildSearchRequest({ query = '', topic = '', language = 'all', minStars = 0, now = new Date() } = {}) {
  const parts = [];
  const term = query.trim();

  if (term) parts.push(term);
  if (topic && topic !== 'all') parts.push(topic);
  if (language && language !== 'all') parts.push(`language:${language}`);
  if (minStars > 0) parts.push(`stars:>=${minStars}`);

  const isDefaultDiscovery = parts.length === 0;

  if (isDefaultDiscovery) {
    const since = new Date(now.getTime() - DISCOVERY_DAYS * 86400000).toISOString().slice(0, 10);
    parts.push(`stars:>=${DISCOVERY_MIN_STARS}`, `pushed:>=${since}`, 'archived:false');
  }

  const q = parts.join(' ');
  const sortParams = isDefaultDiscovery ? '&sort=stars&order=desc' : '';

  return {
    q,
    sort: isDefaultDiscovery ? 'stars' : undefined,
    order: isDefaultDiscovery ? 'desc' : undefined,
    isDefaultDiscovery,
    url: `https://api.github.com/search/repositories?q=${encodeURIComponent(q)}${sortParams}&per_page=30`
  };
}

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
        const canonicalId = LEGACY_FALLBACK_IDS[numericId] ?? numericId;
        const fallback = FALLBACK_REPOSITORIES.find(
          repo => repo.id === canonicalId
        );

        if (fallback) {
          snapshot = fallback;
          id = fallback.id;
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
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('all');
  const [minStars, setMinStars] = useState(0);
  const [repositories, setRepositories] = useState(FALLBACK_REPOSITORIES);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRepo, setSelectedRepo] = useState(null);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [daily, setDaily] = useState(readDailyCache);
  const [isDailyLoading, setIsDailyLoading] = useState(false);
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

  // Daily picks: fetch only what today's cache is missing, one request per source per day.
  useEffect(() => {
    const cached = readDailyCache();

    if (cached.article && cached.repo) return;

    const controller = new AbortController();
    setIsDailyLoading(true);

    (async () => {
      const [article, repo] = await Promise.all([
        cached.article ?? fetchDailyArticle(controller.signal).catch(() => null),
        cached.repo ?? fetchDailyRepo(controller.signal).catch(() => null)
      ]);

      if (controller.signal.aborted) return;

      setDaily({ article, repo });
      writeDailyCache({ article, repo });
      setIsDailyLoading(false);
    })();

    return () => controller.abort();
  }, []);

  const toggleBookmark = (repo) => {
    setBookmarks(prev => {
      const exists = prev.some(b => b.id === repo.id);
      return exists
        ? prev.filter(x => x.id !== repo.id)
        : [...prev, repo];
    });
  };

  // Manage Modal Focus, Focus Trap and Escape Key
  const isModalOpen = Boolean(selectedRepo || selectedArticle);

  useEffect(() => {
    if (!isModalOpen) return;

    const previousActiveElement = document.activeElement;
    const previousBodyOverflow = document.body.style.overflow;
    const modal = modalRef.current;

    const closeModal = () => {
      setSelectedRepo(null);
      setSelectedArticle(null);
    };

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
        closeModal();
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
  }, [isModalOpen]);

  const fetchGitHubRepos = async (queryTerm, topicTerm, langTerm, starsTerm, signal, token) => {
    const isStale = () => token !== searchTokenRef.current;

    setIsLoading(true);
    setApiNotice(null);

    const { url } = buildSearchRequest({
      query: queryTerm,
      topic: topicTerm,
      language: langTerm,
      minStars: starsTerm
    });

    try {
      const res = await fetch(url, {
        signal,
        headers: {
          Accept: 'application/vnd.github.v3+json',
        },
      });

      if (isStale()) return;

      if (!res.ok) {
        const source = isUsingFallback ? t.fallbackSource : t.latestSource;

        if (res.status === 429) {
          let detail = '';
          const retryAfter = res.headers?.get?.('retry-after');
          const remaining = res.headers?.get?.('x-ratelimit-remaining');
          const reset = res.headers?.get?.('x-ratelimit-reset');

          if (retryAfter) {
            detail = t.retryAfter(retryAfter);
          } else if (remaining === '0' && reset) {
            const seconds = Math.ceil((Number(reset) * 1000 - Date.now()) / 1000);

            if (Number.isFinite(seconds)) {
              detail = t.retryAfter(Math.max(0, seconds));
            }
          }

          setApiNotice(t.rateLimit(source, detail));
        } else if (res.status === 403) {
          setApiNotice(t.apiForbidden(source));
        } else {
          setApiNotice(t.apiError(res.status, source));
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

      const source = isUsingFallback ? t.fallbackSource : t.latestSource;
      setApiNotice(t.connectionIssue(source));
    } finally {
      if (!isStale()) {
        setIsLoading(false);
      }
    }
  };

  const topicQueryFor = (tagId) => PRESET_TAGS.find(tag => tag.id === tagId)?.query || '';

  // Single entry point for every search: owns the AbortController and the request token.
  const runSearch = (queryTerm, tagTerm, langTerm, starsTerm, { debounce = 0 } = {}) => {
    // Using any search control means the user left the personal collection view.
    if (onlyBookmarks) setOnlyBookmarks(false);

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

      fetchGitHubRepos(queryTerm, topicQueryFor(tagTerm), langTerm, starsTerm, controller.signal, token);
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
    setSubmittedQuery(searchQuery);
    runSearch(searchQuery, selectedTag, selectedLanguage, minStars);
  };

  const handleTagChange = (tagId) => {
    const nextTag = selectedTag === tagId ? '' : tagId;
    setSelectedTag(nextTag);
    runSearch(submittedQuery, nextTag, selectedLanguage, minStars, { debounce: 350 });
  };

  const handleLanguageChange = (lang) => {
    setSelectedLanguage(lang);
    runSearch(submittedQuery, selectedTag, lang, minStars, { debounce: 350 });
  };

  const handleStarsChange = (stars) => {
    setMinStars(stars);
    runSearch(submittedQuery, selectedTag, selectedLanguage, stars, { debounce: 350 });
  };

  const handleResetSearch = () => {
    setSearchQuery('');
    setSubmittedQuery('');
    setSelectedTag('');
    setSelectedLanguage('all');
    setMinStars(0);
    runSearch('', '', 'all', 0);
  };

  // Filtered repositories based on bookmark filter
  const displayedRepos = useMemo(() => {
    if (onlyBookmarks) {
      return bookmarks;
    }

    return repositories;
  }, [repositories, onlyBookmarks, bookmarks]);

  const isDefaultDiscovery =
    !submittedQuery && !selectedTag && selectedLanguage === 'all' && minStars === 0;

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
    if (!dateString) return t.recent;

    try {
      const date = new Date(dateString);

      if (Number.isNaN(date.getTime())) {
        return t.recent;
      }

      return date.toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch {
      return t.recent;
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
              <span style={{ color: 'var(--text-dim)' }}>{t.by}{' '}</span>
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
              aria-label={t.switchLanguage}
              title={t.switchLanguage}
            >
              <WorldIcon />
            </button>
            <button
              type="button"
              onClick={() => setOnlyBookmarks(!onlyBookmarks)}
              className={`btn-bookmark-counter ${onlyBookmarks ? 'active' : ''}`}
              title={onlyBookmarks ? t.showAll : t.showBookmarks}
              aria-label={onlyBookmarks ? t.showAll : t.showBookmarks}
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
                className="btn-clear-search"
                aria-label={t.clearSearch}
                onClick={() => {
                  setSearchQuery('');
                  setSubmittedQuery('');
                  runSearch('', selectedTag, selectedLanguage, minStars);
                }}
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
                  {t.starOptionLabels[opt.value]}
                </option>
              ))}
            </select>
            <span className="select-arrow">▼</span>
          </div>

          <div className="custom-select-wrap">
            <select
              value={selectedLanguage}
              onChange={e => handleLanguageChange(e.target.value)}
              aria-label={t.langFilter}
              className="custom-select"
            >
              {LANGUAGE_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>
                  {t.languageOptionLabels[opt.value]}
                </option>
              ))}
            </select>
            <span className="select-arrow">▼</span>
          </div>
        </div>

        {/* Context Chips */}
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
                {t.tagLabels[tag.id]}
              </button>
            );
          })}
        </div>

        {/* Today picks */}
        <DailyStrip
          article={daily.article}
          repo={daily.repo}
          isLoading={isDailyLoading}
          onOpenArticle={setSelectedArticle}
          onOpenRepo={setSelectedRepo}
          formatNumber={formatNumber}
          t={t}
        />

        {/* API Limit Notice */}
        <div aria-live="polite">
          {apiNotice && (
            <div className="notice-banner">
              <span>{apiNotice}</span>
              <button
                type="button"
                onClick={() => setApiNotice(null)}
                style={{ background: 'transparent', border: 'none', color: 'inherit', cursor: 'pointer' }}
                aria-label={t.closeNotice}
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
              {t.savedCount(displayedRepos.length)}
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

        {/* Discovery / fallback context */}
        {!onlyBookmarks && !isLoading && (isUsingFallback || isDefaultDiscovery) && (
          <p className="results-meta">
            {isUsingFallback ? t.fallbackHint(FALLBACK_SNAPSHOT_DATE) : t.discoveryHint}
          </p>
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
              {!onlyBookmarks && (
                <button
                  type="button"
                  onClick={handleResetSearch}
                  className="btn-show-all"
                >
                  {t.resetSearch}
                </button>
              )}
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
                  t={t}
                />
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="app-footer">
          <span>{t.footerLabel}</span>
          <span>
            {t.by}{' '}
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
          t={t}
        />
      )}

      {selectedArticle && (
        <ArticleModal
          modalRef={modalRef}
          article={selectedArticle}
          setSelectedArticle={setSelectedArticle}
          formatDate={formatDate}
          t={t}
        />
      )}
    </div>
  );
}

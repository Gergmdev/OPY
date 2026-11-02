import React, { useState, useEffect, useMemo, useRef } from 'react';
import { FALLBACK_REPOSITORIES, PRESET_TAGS, STAR_OPTIONS, LANGUAGE_OPTIONS } from './constants';
import { SearchIcon, StarIcon, ForkIcon, BookmarkIcon, ExternalLinkIcon, CopyIcon, CheckIcon, CalendarIcon, CloseIcon, TerminalIcon, GithubIcon, CodeIcon } from './components/Icons';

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

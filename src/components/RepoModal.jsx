import { CloseIcon, TerminalIcon, StarIcon, ForkIcon, BookmarkIcon, GithubIcon, ExternalLinkIcon, CopyIcon, CheckIcon } from './Icons';

export function RepoModal({
  modalRef,
  selectedRepo,
  bookmarks,
  toggleBookmark,
  setSelectedRepo,
  formatNumber,
  copiedClone,
  copyCloneCommand,
  t
}) {
  const isBookmarked = bookmarks.some(b => b.id === selectedRepo.id);

  return (
    <div className="modal-backdrop" onClick={() => setSelectedRepo(null)}>
      <div
        ref={modalRef}
        className="modal-box"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-repo-title"
        tabIndex={-1}
        onClick={e => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-author-row">
            <img src={selectedRepo.owner.avatar_url} alt={selectedRepo.owner.login} className="modal-avatar" />
            <div style={{ minWidth: 0 }}>
              <a href={selectedRepo.owner.html_url} target="_blank" rel="noopener noreferrer" className="card-owner">
                @{selectedRepo.owner.login}
              </a>
              <h3 id="modal-repo-title" className="modal-repo-title">{selectedRepo.name}</h3>
            </div>
          </div>
          <button type="button" onClick={() => setSelectedRepo(null)} className="btn-modal-close" title={t.close} aria-label={t.close}>
            <CloseIcon />
          </button>
        </div>

        <p className="modal-desc">{selectedRepo.description || t.noDescriptionModal}</p>

        <div className="modal-stats-grid">
          <div className="modal-stat-card">
            <span className="modal-stat-label">{t.stars}</span>
            <span className="modal-stat-val stars"><StarIcon /> {formatNumber(selectedRepo.stargazers_count)}</span>
          </div>
          <div className="modal-stat-card">
            <span className="modal-stat-label">{t.forks}</span>
            <span className="modal-stat-val forks"><ForkIcon /> {formatNumber(selectedRepo.forks_count)}</span>
          </div>
          <div className="modal-stat-card">
            <span className="modal-stat-label">{t.lang}</span>
            <span className="modal-stat-val lang" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {selectedRepo.language || t.notAvailable}
            </span>
          </div>
        </div>

        <div className="clone-box">
          <span className="clone-title"><TerminalIcon /> {t.clone}</span>
          <div className="clone-input-row">
            <code className="clone-command">git clone {selectedRepo.html_url}.git</code>
            <button type="button" onClick={() => copyCloneCommand(selectedRepo.html_url)} className="btn-clone-copy">
              {copiedClone ? <CheckIcon /> : <CopyIcon />}
              <span>{copiedClone ? t.copied : t.copy}</span>
            </button>
          </div>
        </div>

        {selectedRepo.topics && selectedRepo.topics.length > 0 && (
          <div className="topics-row">
            {selectedRepo.topics.slice(0, 8).map(topic => (
              <span key={topic} className="topic-badge">#{topic}</span>
            ))}
          </div>
        )}

        <div className="modal-actions">
          <button
            type="button"
            onClick={() => toggleBookmark(selectedRepo)}
            className={`btn-modal-bookmark ${isBookmarked ? 'active' : ''}`}
            aria-pressed={isBookmarked}
          >
            <BookmarkIcon filled={isBookmarked} />
            <span>{isBookmarked ? t.bookmarked : t.bookmark}</span>
          </button>
          <a href={selectedRepo.html_url} target="_blank" rel="noopener noreferrer" className="btn-modal-github">
            <GithubIcon />
            <span>{t.visit}</span>
            <ExternalLinkIcon />
          </a>
        </div>
      </div>
    </div>
  );
}

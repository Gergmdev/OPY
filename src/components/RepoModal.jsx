import { CloseIcon, TerminalIcon, StarIcon, ForkIcon, BookmarkIcon, GithubIcon, ExternalLinkIcon, CopyIcon, CheckIcon } from './Icons';

export function RepoModal({
  modalRef,
  selectedRepo,
  bookmarks,
  toggleBookmark,
  setSelectedRepo,
  formatNumber,
  copiedClone,
  copyCloneCommand
}) {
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
          <button type="button" onClick={() => setSelectedRepo(null)} className="btn-modal-close" title="Cerrar" aria-label="Cerrar">
            <CloseIcon />
          </button>
        </div>

        <p className="modal-desc">{selectedRepo.description || 'No detailed description available for this project.'}</p>

        <div className="modal-stats-grid">
          <div className="modal-stat-card">
            <span className="modal-stat-label">Stars</span>
            <span className="modal-stat-val stars"><StarIcon /> {formatNumber(selectedRepo.stargazers_count)}</span>
          </div>
          <div className="modal-stat-card">
            <span className="modal-stat-label">Forks</span>
            <span className="modal-stat-val forks"><ForkIcon /> {formatNumber(selectedRepo.forks_count)}</span>
          </div>
          <div className="modal-stat-card">
            <span className="modal-stat-label">Language</span>
            <span className="modal-stat-val lang" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {selectedRepo.language || 'N/A'}
            </span>
          </div>
        </div>

        <div className="clone-box">
          <span className="clone-title"><TerminalIcon /> Clone repository:</span>
          <div className="clone-input-row">
            <code className="clone-command">git clone {selectedRepo.html_url}.git</code>
            <button type="button" onClick={() => copyCloneCommand(selectedRepo.html_url)} className="btn-clone-copy">
              {copiedClone ? <CheckIcon /> : <CopyIcon />}
              <span>{copiedClone ? 'COPIED' : 'COPY'}</span>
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
            className={`btn-modal-bookmark ${bookmarks.some(b => b.id === selectedRepo.id) ? 'active' : ''}`}
          >
            <BookmarkIcon filled={bookmarks.some(b => b.id === selectedRepo.id)} />
            <span>{bookmarks.some(b => b.id === selectedRepo.id) ? 'BOOKMARKED' : 'BOOKMARK'}</span>
          </button>
          <a href={selectedRepo.html_url} target="_blank" rel="noopener noreferrer" className="btn-modal-github">
            <GithubIcon />
            <span>VISIT GITHUB</span>
            <ExternalLinkIcon />
          </a>
        </div>
      </div>
    </div>
  );
}

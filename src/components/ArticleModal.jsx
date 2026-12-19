import { CloseIcon, ExternalLinkIcon, CalendarIcon } from './Icons';

export function ArticleModal({ modalRef, article, setSelectedArticle, formatDate, t }) {
  return (
    <div className="modal-backdrop" onClick={() => setSelectedArticle(null)}>
      <div
        ref={modalRef}
        className="modal-box"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-article-title"
        tabIndex={-1}
        onClick={e => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-author-row">
            <span className="article-source-badge">dev.to</span>
            <div className="article-author-block">
              <span className="card-owner">@{article.author || 'dev.to'}</span>
              <h3 id="modal-article-title" className="modal-repo-title article-title">{article.title}</h3>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSelectedArticle(null)}
            className="btn-modal-close"
            title={t.close}
            aria-label={t.close}
          >
            <CloseIcon />
          </button>
        </div>

        <p className="modal-desc">{article.description || t.noDescriptionModal}</p>

        <div className="article-meta-row">
          {article.publishedAt && (
            <span className="article-date">
              <CalendarIcon /> {formatDate(article.publishedAt)}
            </span>
          )}
          {article.tags.length > 0 && (
            <div className="topics-row">
              {article.tags.map(tag => (
                <span key={tag} className="topic-badge">#{tag}</span>
              ))}
            </div>
          )}
        </div>

        <div className="modal-actions">
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-modal-github"
          >
            <span>{t.readArticle}</span>
            <ExternalLinkIcon />
          </a>
        </div>
      </div>
    </div>
  );
}

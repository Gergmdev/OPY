import { StarIcon, ForkIcon, CalendarIcon, BookmarkIcon } from './Icons';

export function RepoCard({ repo, isBookmarked, toggleBookmark, setSelectedRepo, formatNumber, formatDate, t }) {
  const openDetails = () => setSelectedRepo(repo);

  return (
    // The whole card stays mouse-clickable; the repo name is the real keyboard control,
    // so this element does not claim a button role around another button.
    <article onClick={openDetails} className="project-card">
      <div>
        <div className="card-top">
          <div className="card-identity">
            <img
              src={repo.owner.avatar_url}
              alt=""
              width="36"
              height="36"
              className="card-avatar"
              loading="lazy"
            />
            <div className="card-names">
              <span className="card-owner">{repo.owner.login} /</span>
              <h2 className="card-repo-name">
                <button
                  type="button"
                  className="card-name-button"
                  onClick={(e) => { e.stopPropagation(); openDetails(); }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openDetails();
                    }
                  }}
                  aria-label={`${t.viewDetails} ${repo.name}`}
                >
                  {repo.name}
                </button>
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); toggleBookmark(repo); }}
            className={`btn-card-bookmark ${isBookmarked ? 'bookmarked' : ''}`}
            aria-label={isBookmarked ? t.removeBookmark(repo.name) : t.bookmarkRepo(repo.name)}
            aria-pressed={isBookmarked}
          >
            <BookmarkIcon filled={isBookmarked} />
          </button>
        </div>
        <p className="card-description">{repo.description || t.noDescription}</p>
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
        <span
          className="card-date"
          title={t.lastPush}
          aria-label={`${t.lastPush}: ${formatDate(repo.pushed_at)}`}
        >
          <CalendarIcon />
          {formatDate(repo.pushed_at)}
        </span>
      </div>
    </article>
  );
}

import { StarIcon, ForkIcon, CalendarIcon, BookmarkIcon } from './Icons';

export function RepoCard({ repo, isBookmarked, toggleBookmark, setSelectedRepo, formatNumber, formatDate }) {
  return (
    <article
      key={repo.id}
      onClick={() => setSelectedRepo(repo)}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;

        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setSelectedRepo(repo);
        }
      }}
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
              <span className="card-owner">{repo.owner.login} /</span>
              <h2 className="card-repo-name">{repo.name}</h2>
            </div>
          </div>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); toggleBookmark(repo); }}
            className={`btn-card-bookmark ${isBookmarked ? 'bookmarked' : ''}`}
            aria-label={isBookmarked ? `Remove ${repo.name} from bookmarks` : `Bookmark ${repo.name}`}
            aria-pressed={isBookmarked}
          >
            <BookmarkIcon filled={isBookmarked} />
          </button>
        </div>
        <p className="card-description">{repo.description || 'No description provided.'}</p>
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
}

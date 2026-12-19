import { DAILY_FALLBACK_ARTICLE, DAILY_FALLBACK_REPO } from '../constants';
import { StarIcon } from './Icons';

export function DailyStrip({ article, repo, isLoading, onOpenArticle, onOpenRepo, formatNumber, t }) {
  const shownArticle = article ?? DAILY_FALLBACK_ARTICLE;
  const shownRepo = repo ?? DAILY_FALLBACK_REPO;
  const articleLoading = isLoading && !article;
  const repoLoading = isLoading && !repo;

  return (
    <section className="daily-strip" aria-label={t.todaySection}>
      <button
        type="button"
        className="daily-card"
        onClick={() => onOpenArticle(shownArticle)}
        aria-label={`${t.openArticle}: ${shownArticle.title}`}
      >
        <span className="daily-card-label">
          {t.articleOfTheDay}
          {!isLoading && shownArticle.sample && (
            <span className="daily-sample-tag">{t.offlineSampleDaily}</span>
          )}
        </span>
        <span className="daily-card-title">
          {articleLoading ? t.loadingDaily : shownArticle.title}
        </span>
        <span className="daily-card-meta">
          <span>{shownArticle.author || 'dev.to'}</span>
          <span aria-hidden="true">·</span>
          <span>dev.to</span>
        </span>
        {!articleLoading && shownArticle.description && (
          <span className="daily-card-desc">{shownArticle.description}</span>
        )}
      </button>

      <button
        type="button"
        className="daily-card"
        onClick={() => onOpenRepo(shownRepo)}
        aria-label={`${t.viewDetails} ${shownRepo.name}`}
      >
        <span className="daily-card-label">
          {t.repoOfTheDay}
          {!isLoading && shownRepo.sample && (
            <span className="daily-sample-tag">{t.offlineSampleDaily}</span>
          )}
        </span>
        <span className="daily-card-title">
          {repoLoading ? t.loadingDaily : `${shownRepo.owner.login} / ${shownRepo.name}`}
        </span>
        <span className="daily-card-meta">
          <span className="stat-item stars">
            <StarIcon /> {formatNumber(shownRepo.stargazers_count)}
          </span>
          {shownRepo.language && <span>{shownRepo.language}</span>}
        </span>
        {!repoLoading && shownRepo.description && (
          <span className="daily-card-desc">{shownRepo.description}</span>
        )}
      </button>
    </section>
  );
}

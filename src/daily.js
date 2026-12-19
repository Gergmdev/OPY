// Daily picks: one article and one repository, stable for the whole local day.

export const DAILY_STORAGE_KEY = 'opy_daily';
const DAILY_STORAGE_VERSION = 1;

export const DAILY_ARTICLES_URL =
  'https://dev.to/api/articles?tags=ai,design,webdev&top=7&per_page=30';

const DAILY_REPO_DAYS = 14;
const DAILY_REPO_MIN_STARS = 500;

// Local date, not UTC: the picks change at local midnight.
export function dateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

// Deterministic pick: the same date selects the same item for everyone.
export function pickIndexForDate(dateString, length) {
  if (!Number.isInteger(length) || length <= 0) return 0;

  let hash = 0;

  for (let i = 0; i < dateString.length; i += 1) {
    hash = (hash * 31 + dateString.charCodeAt(i)) >>> 0;
  }

  return hash % length;
}

export function buildDailyRepoRequest(now = new Date()) {
  const since = new Date(now.getTime() - DAILY_REPO_DAYS * 86400000)
    .toISOString()
    .slice(0, 10);
  const q = `topic:ai stars:>=${DAILY_REPO_MIN_STARS} pushed:>=${since} archived:false`;

  return `https://api.github.com/search/repositories?q=${encodeURIComponent(q)}&sort=stars&order=desc&per_page=30`;
}

const firstString = (...values) => values.find(value => typeof value === 'string') ?? '';

export function normalizeArticle(entry) {
  if (!entry || typeof entry !== 'object') return null;

  const title = typeof entry.title === 'string' ? entry.title.trim() : '';
  const url = typeof entry.url === 'string' ? entry.url : '';

  if (!title || !url.startsWith('https://')) return null;

  const tags = Array.isArray(entry.tag_list)
    ? entry.tag_list
    : Array.isArray(entry.tags)
      ? entry.tags
      : [];

  return {
    id: Number.isSafeInteger(entry.id) ? entry.id : null,
    title,
    description: typeof entry.description === 'string' ? entry.description.trim() : '',
    url,
    coverImage: firstString(entry.cover_image, entry.coverImage),
    tags: tags.filter(tag => typeof tag === 'string').slice(0, 5),
    author: firstString(entry.user?.name, entry.author),
    publishedAt: firstString(entry.published_at, entry.publishedAt)
  };
}

export function normalizeRepo(entry) {
  if (!entry || typeof entry !== 'object') return null;

  const isValid =
    Number.isSafeInteger(entry.id) &&
    entry.id > 0 &&
    typeof entry.name === 'string' &&
    entry.name.length > 0 &&
    typeof entry.html_url === 'string' &&
    entry.html_url.startsWith('https://') &&
    entry.owner &&
    typeof entry.owner.login === 'string' &&
    typeof entry.owner.avatar_url === 'string' &&
    typeof entry.owner.html_url === 'string' &&
    Number.isFinite(entry.stargazers_count) &&
    Number.isFinite(entry.forks_count);

  return isValid ? entry : null;
}

export function readDailyCache() {
  const empty = { article: null, repo: null };

  try {
    const parsed = JSON.parse(localStorage.getItem(DAILY_STORAGE_KEY));

    if (
      !parsed ||
      parsed.version !== DAILY_STORAGE_VERSION ||
      parsed.date !== dateKey()
    ) {
      return empty;
    }

    return {
      article: normalizeArticle(parsed.article),
      repo: normalizeRepo(parsed.repo)
    };
  } catch {
    return empty;
  }
}

export function writeDailyCache({ article, repo }) {
  try {
    localStorage.setItem(
      DAILY_STORAGE_KEY,
      JSON.stringify({
        version: DAILY_STORAGE_VERSION,
        date: dateKey(),
        article: article ?? null,
        repo: repo ?? null
      })
    );
  } catch (err) {
    console.warn('Could not persist the daily picks:', err);
  }
}

async function fetchJson(url, signal) {
  const res = await fetch(url, {
    signal,
    headers: { Accept: 'application/json' }
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }

  return res.json();
}

export async function fetchDailyArticle(signal) {
  const data = await fetchJson(DAILY_ARTICLES_URL, signal);
  const articles = (Array.isArray(data) ? data : [])
    .map(normalizeArticle)
    .filter(Boolean);

  if (articles.length === 0) {
    throw new Error('No valid articles');
  }

  return articles[pickIndexForDate(dateKey(), articles.length)];
}

export async function fetchDailyRepo(signal) {
  const data = await fetchJson(buildDailyRepoRequest(), signal);
  const items = (Array.isArray(data?.items) ? data.items : [])
    .map(normalizeRepo)
    .filter(Boolean);

  if (items.length === 0) {
    throw new Error('No valid repositories');
  }

  return items[pickIndexForDate(dateKey(), items.length)];
}

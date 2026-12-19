import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  DAILY_STORAGE_KEY,
  dateKey,
  pickIndexForDate,
  buildDailyRepoRequest,
  normalizeArticle,
  normalizeRepo,
  readDailyCache,
  writeDailyCache,
  fetchDailyArticle,
  fetchDailyRepo
} from './daily';

const validArticle = {
  id: 10,
  title: 'Designing for developers',
  description: 'A short summary',
  url: 'https://dev.to/someone/designing-for-developers',
  cover_image: 'https://example.com/cover.png',
  tag_list: ['design', 'webdev'],
  user: { name: 'Someone' },
  published_at: '2026-12-01T10:00:00Z'
};

const validRepo = {
  id: 123,
  name: 'animate-ui',
  html_url: 'https://github.com/someone/animate-ui',
  owner: {
    login: 'someone',
    avatar_url: 'https://avatars.githubusercontent.com/u/1',
    html_url: 'https://github.com/someone'
  },
  stargazers_count: 1200,
  forks_count: 80,
  language: 'TypeScript',
  description: 'Animated components',
  pushed_at: '2026-12-01T00:00:00Z',
  updated_at: '2026-12-01T00:00:00Z',
  topics: ['react', 'ui']
};

describe('daily picks', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('builds the date key from the local date, not UTC', () => {
    expect(dateKey(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05');
  });

  it('picks the same index for the same date and stays in range', () => {
    const first = pickIndexForDate('2026-12-18', 30);

    expect(pickIndexForDate('2026-12-18', 30)).toBe(first);
    expect(first).toBeGreaterThanOrEqual(0);
    expect(first).toBeLessThan(30);
  });

  it('handles an empty list', () => {
    expect(pickIndexForDate('2026-12-18', 0)).toBe(0);
  });

  it('builds a repo query with the AI topic and activity window', () => {
    const url = decodeURIComponent(
      buildDailyRepoRequest(new Date('2026-12-18T12:00:00Z'))
    );

    expect(url).toContain('topic:ai');
    expect(url).toContain('stars:>=500');
    expect(url).toContain('pushed:>=2026-12-04');
    expect(url).toContain('archived:false');
    expect(url).toContain('sort=stars');
  });

  it("round-trips today's cache", () => {
    writeDailyCache({ article: normalizeArticle(validArticle), repo: validRepo });

    const cached = readDailyCache();

    expect(cached.article).toMatchObject({
      title: 'Designing for developers',
      author: 'Someone',
      tags: ['design', 'webdev']
    });
    expect(cached.repo.id).toBe(123);
  });

  it('ignores cache from another day or an invalid payload', () => {
    localStorage.setItem(
      DAILY_STORAGE_KEY,
      JSON.stringify({ version: 1, date: '1999-01-01', article: validArticle, repo: validRepo })
    );

    expect(readDailyCache()).toEqual({ article: null, repo: null });

    localStorage.setItem(DAILY_STORAGE_KEY, 'not json');

    expect(readDailyCache()).toEqual({ article: null, repo: null });
  });

  it('rejects malformed articles and repositories', () => {
    expect(normalizeArticle({ title: 'No url' })).toBeNull();
    expect(normalizeArticle({ ...validArticle, url: 'http://insecure.example' })).toBeNull();
    expect(normalizeRepo({ id: 1, name: 'x' })).toBeNull();
    expect(normalizeRepo(validRepo).id).toBe(123);
  });

  it('picks a deterministic article from the API response', async () => {
    const entries = [1, 2, 3, 4, 5].map(id => ({ ...validArticle, id }));

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: true, json: async () => entries })
    );

    const article = await fetchDailyArticle();
    const expected = entries[pickIndexForDate(dateKey(), entries.length)];

    expect(article.id).toBe(expected.id);
  });

  it('picks a deterministic repository from the search response', async () => {
    const items = [101, 102, 103].map(id => ({ ...validRepo, id }));

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: true, json: async () => ({ items }) })
    );

    const repo = await fetchDailyRepo();
    const expected = items[pickIndexForDate(dateKey(), items.length)];

    expect(repo.id).toBe(expected.id);
  });

  it('throws when the source fails or returns nothing usable', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 429 }));

    await expect(fetchDailyArticle()).rejects.toThrow('HTTP 429');

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => [] }));

    await expect(fetchDailyArticle()).rejects.toThrow('No valid articles');
  });
});

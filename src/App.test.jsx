import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import App, { buildSearchRequest, readStoredBookmarks } from './App';
import { DAILY_STORAGE_KEY, dateKey } from './daily';
import { PRESET_TAGS, STAR_OPTIONS } from './constants';
import { dict } from './i18n';

// Creates a complete repository snapshot matching GitHub's data structure.
const createValidRepo = (overrides = {}) => ({
  id: 41881900,
  name: 'vscode',
  full_name: 'microsoft/vscode',
  html_url: 'https://github.com/microsoft/vscode',
  description: 'Visual Studio Code',
  owner: {
    login: 'microsoft',
    avatar_url: 'https://example.com/avatar.png',
    html_url: 'https://github.com/microsoft'
  },
  stargazers_count: 100,
  forks_count: 20,
  language: 'TypeScript',
  updated_at: '2026-01-01T00:00:00Z',
  pushed_at: '2026-11-20T00:00:00Z',
  topics: ['editor', 'development'],
  ...overrides
});

const createGitHubResponse = (items, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  json: vi.fn().mockResolvedValue({ items })
});

const submitSearch = (query) => {
  const input = screen.getByPlaceholderText('Search projects...');
  fireEvent.change(input, { target: { value: query } });
  fireEvent.submit(input.closest('form'));
};

// JSDOM does not calculate element layout, so simulate visible elements.
const mockElementVisibility = () => {
  vi.spyOn(HTMLElement.prototype, 'getClientRects').mockReturnValue([
    { width: 1, height: 1 }
  ]);
};

const openReactModal = async () => {
  render(<App />);

  const card = await screen.findByRole('button', {
    name: /View details for react/i
  });

  card.focus();
  fireEvent.click(card);

  const modal = await screen.findByRole('dialog');

  return { card, modal };
};

describe('OPY Comprehensive Tests', () => {
  beforeEach(() => {
    localStorage.clear();
    // Seed today's daily picks so the Today strip adds no fetch calls to these tests.
    localStorage.setItem(
      DAILY_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        date: dateKey(),
        article: {
          id: 1,
          title: 'Daily test article',
          description: '',
          url: 'https://dev.to/test',
          tag_list: [],
          user: { name: 'tester' },
          published_at: '2026-01-01T00:00:00Z'
        },
        repo: createValidRepo({ id: 777777, name: 'daily-sample-repo' })
      })
    );
    vi.clearAllMocks();
    vi.unstubAllGlobals();
    // Keep the fallback dataset deterministic; individual tests override this.
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network unavailable in tests')));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('toggles bookmarks and persists to localStorage', async () => {
    render(<App />);

    // Target a card button; the header's bookmark toggle also matches /bookmark/i.
    const firstBtn = await screen.findByRole('button', {
      name: /Bookmark react/i
    });

    fireEvent.click(firstBtn);

    await waitFor(() => {
      const saved = JSON.parse(localStorage.getItem('opy_bookmarks'));

      expect(saved.ids.length).toBeGreaterThan(0);
      expect(saved.ids[0].name).toBeDefined();
    });

    fireEvent.click(firstBtn);

    await waitFor(() => {
      const updated = JSON.parse(localStorage.getItem('opy_bookmarks'));
      expect(updated.ids).toEqual([]);
    });
  });

  it('handles migrations, deduplication, and invalid data', () => {
    const mixedData = [
      10270250,
      10270250,
      createValidRepo(),
      { id: 9999999 },
      999999999
    ];

    localStorage.setItem('opy_bookmarks', JSON.stringify(mixedData));

    const bookmarks = readStoredBookmarks();

    expect(bookmarks.length).toBe(2);
    expect(bookmarks.some(b => b.id === 10270250)).toBe(true);
    expect(bookmarks.some(b => b.id === 41881900)).toBe(true);
    expect(bookmarks.some(b => b.id === 9999999)).toBe(false);
  });

  it('handles versioned format {version, ids}', () => {
    const versionedData = {
      version: 1,
      ids: [
        10270250,
        createValidRepo()
      ]
    };

    localStorage.setItem('opy_bookmarks', JSON.stringify(versionedData));

    const bookmarks = readStoredBookmarks();

    expect(bookmarks.length).toBe(2);
    expect(bookmarks.some(b => b.id === 10270250)).toBe(true);
    expect(bookmarks.some(b => b.id === 41881900)).toBe(true);
  });

  it('persists bookmarks after unmounting and remounting', async () => {
    const repo = createValidRepo({ id: 123 });

    localStorage.setItem('opy_bookmarks', JSON.stringify([repo]));

    const { unmount } = render(<App />);

    await waitFor(() => {
      const saved = JSON.parse(localStorage.getItem('opy_bookmarks'));
      expect(saved.ids[0].id).toBe(123);
    });

    unmount();

    render(<App />);

    await waitFor(() => {
      const saved = JSON.parse(localStorage.getItem('opy_bookmarks'));
      expect(saved.ids[0].id).toBe(123);
    });
  });

  it('updates search query state', () => {
    render(<App />);

    const input = screen.getByPlaceholderText('Search projects...');

    fireEvent.change(input, { target: { value: 'rust' } });

    expect(input.value).toBe('rust');
  });

  it('keyboard accessibility: RepoCard can be opened with Enter key', async () => {
    render(<App />);

    const card = await screen.findByRole('button', {
      name: /View details for react/i
    });

    fireEvent.keyDown(card, { key: 'Enter', code: 'Enter' });

    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('H-02: preserves local fallback repositories after an initial HTTP failure', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(createGitHubResponse([], 429))
    );

    render(<App />);

    expect(
      await screen.findByText(/Rate limit reached.*Showing local featured repositories/i)
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: /View details for react/i })
    ).toBeInTheDocument();
  });

  it('H-02: preserves successful GitHub results after a subsequent HTTP failure', async () => {
    const successfulRepo = createValidRepo({
      id: 900001,
      name: 'h02-success-repo'
    });

    const fetchMock = vi.fn()
      .mockResolvedValueOnce(createGitHubResponse([successfulRepo]))
      .mockResolvedValueOnce(createGitHubResponse([], 500));

    vi.stubGlobal('fetch', fetchMock);

    render(<App />);

    expect(
      await screen.findByRole('button', {
        name: /View details for h02-success-repo/i
      })
    ).toBeInTheDocument();

    submitSearch('h02-failed-search');

    expect(
      await screen.findByText(/GitHub API error \(500\).*Showing previous results/i)
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', {
        name: /View details for h02-success-repo/i
      })
    ).toBeInTheDocument();
  });

  it('H-02: preserves successful GitHub results after a network failure', async () => {
    const successfulRepo = createValidRepo({
      id: 900002,
      name: 'h02-network-repo'
    });

    const fetchMock = vi.fn()
      .mockResolvedValueOnce(createGitHubResponse([successfulRepo]))
      .mockRejectedValueOnce(new Error('Network unavailable'));

    vi.stubGlobal('fetch', fetchMock);

    render(<App />);

    expect(
      await screen.findByRole('button', {
        name: /View details for h02-network-repo/i
      })
    ).toBeInTheDocument();

    submitSearch('h02-network-search');

    expect(
      await screen.findByText(/Connection issue.*Showing previous results/i)
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', {
        name: /View details for h02-network-repo/i
      })
    ).toBeInTheDocument();
  });

  it('H-02: replaces fallback results and clears the notice after recovery', async () => {
    const recoveredRepo = createValidRepo({
      id: 900003,
      name: 'h02-recovered-repo'
    });

    const fetchMock = vi.fn()
      .mockResolvedValueOnce(createGitHubResponse([], 429))
      .mockResolvedValueOnce(createGitHubResponse([recoveredRepo]));

    vi.stubGlobal('fetch', fetchMock);

    render(<App />);

    expect(
      await screen.findByText(/Rate limit reached.*Showing local featured repositories/i)
    ).toBeInTheDocument();

    submitSearch('h02-recovery-search');

    expect(
      await screen.findByRole('button', {
        name: /View details for h02-recovered-repo/i
      })
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.queryByText(/Rate limit reached/i)).not.toBeInTheDocument();
    });

    expect(
      screen.queryByRole('button', { name: /View details for react/i })
    ).not.toBeInTheDocument();
  });

  // H-03: Modal focus management

  it('H-03: moves focus into the modal when it opens', async () => {
    mockElementVisibility();

    const { modal } = await openReactModal();

    const firstFocusable = modal.querySelector('a[href]');

    expect(firstFocusable).not.toBeNull();
    expect(document.activeElement).toBe(firstFocusable);
  });

  it('H-03: Tab moves focus from the last element to the first', async () => {
    mockElementVisibility();

    const { modal } = await openReactModal();

    const focusable = modal.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    last.focus();
    fireEvent.keyDown(document, { key: 'Tab' });

    expect(document.activeElement).toBe(first);
  });

  it('H-03: Shift+Tab moves focus from the first element to the last', async () => {
    mockElementVisibility();

    const { modal } = await openReactModal();

    const focusable = modal.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    first.focus();
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });

    expect(document.activeElement).toBe(last);
  });

  it('H-03: keeps focus inside the modal if focus moves outside', async () => {
    mockElementVisibility();

    const { modal } = await openReactModal();

    const first = modal.querySelector('a[href]');
    const outsideButton = screen.getByRole('button', {
      name: /Show saved bookmarks/i
    });

    outsideButton.focus();
    fireEvent.keyDown(document, { key: 'Tab' });

    expect(modal.contains(document.activeElement)).toBe(true);
    expect(document.activeElement).toBe(first);
  });

  it('H-03: Escape closes the modal and restores focus to the opening card', async () => {
    mockElementVisibility();

    const { card } = await openReactModal();

    expect(screen.getByRole('dialog')).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.activeElement).toBe(card);
  });

  it('H-04: displays Recent when a repository has an invalid update date', async () => {
    const invalidDateRepo = createValidRepo({
      id: 900004,
      name: 'h04-invalid-date',
      pushed_at: 'not-a-valid-date'
    });

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        createGitHubResponse([invalidDateRepo])
      )
    );

    render(<App />);

    expect(
      await screen.findByRole('button', {
        name: /View details for h04-invalid-date/i
      })
    ).toBeInTheDocument();

    expect(screen.getByText('Recent')).toBeInTheDocument();
  });

  it('H-05: bookmark keyboard interaction does not open the modal', async () => {
    render(<App />);

    const bookmarkButton = await screen.findByRole('button', {
      name: /Bookmark react/i
    });

    fireEvent.keyDown(bookmarkButton, { key: 'Enter' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    fireEvent.keyDown(bookmarkButton, { key: ' ' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('uses an activity-based default query instead of the all-time star leaderboard', () => {
    const request = buildSearchRequest({ now: new Date('2026-11-29T12:00:00Z') });

    expect(request.isDefaultDiscovery).toBe(true);
    expect(request.q).toContain('stars:>=1000');
    expect(request.q).toContain('pushed:>=2026-10-30');
    expect(request.q).toContain('archived:false');
    expect(request.sort).toBe('stars');
    expect(request.order).toBe('desc');
    expect(request.url).toContain('sort=stars');
    expect(request.url).toContain('order=desc');
  });

  it('keeps explicit filters free of hidden default qualifiers', () => {
    const learn = PRESET_TAGS.find(tag => tag.id === 'learn');
    const request = buildSearchRequest({
      query: 'react hooks',
      topic: learn.query,
      language: 'javascript',
      minStars: 5000,
      now: new Date('2026-11-29T12:00:00Z')
    });

    expect(request.isDefaultDiscovery).toBe(false);
    expect(request.q).toContain('react hooks');
    expect(request.q).toContain('topic:education');
    expect(request.q).toContain('language:javascript');
    expect(request.q).toContain('stars:>=5000');
    expect(request.q).not.toContain('pushed:>=');
    expect(request.sort).toBeUndefined();
    expect(request.order).toBeUndefined();
    expect(request.url).not.toContain('sort=');
    expect(request.url).not.toContain('order=');
  });

  it('sets the Learn preset to an explicit education query with a 100-star floor', () => {
    const learn = PRESET_TAGS.find(tag => tag.id === 'learn');

    expect(learn.query).toBe('topic:education stars:>=100 archived:false');
  });

  it('offers 10+ and 100+ star filters alongside the existing options', () => {
    expect(STAR_OPTIONS.map(opt => opt.value)).toEqual([
      0,
      10,
      100,
      1000,
      5000,
      10000,
      50000
    ]);
  });

  it('describes the 30-day traction rule in both languages', () => {
    expect(dict.en.discoveryHint).toContain('30 days');
    expect(dict.es.discoveryHint).toContain('30 días');
  });

  it('displays the last push date on cards instead of the metadata update date', async () => {
    const repo = createValidRepo({
      id: 900005,
      name: 'push-date-repo',
      pushed_at: '2026-11-20T12:00:00Z',
      updated_at: '2026-01-01T12:00:00Z'
    });

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(createGitHubResponse([repo])));

    render(<App />);

    const card = await screen.findByRole('button', {
      name: /View details for push-date-repo/i
    });
    const date = card.closest('article').querySelector('.card-date');

    expect(date).toHaveAttribute('title', 'Last push');
    expect(date).toHaveAttribute('aria-label', 'Last push: Nov 20, 2026');
    expect(date).toHaveTextContent('Nov 20, 2026');
    expect(date).not.toHaveTextContent('Jan 1, 2026');
  });

  it('provides the same translation keys in both languages', () => {
    expect(Object.keys(dict.es).sort()).toEqual(Object.keys(dict.en).sort());
  });

  it('translates cards and the modal when the language changes', async () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Change language/i }));

    const card = await screen.findByRole('button', { name: /Ver detalles de react/i });
    fireEvent.click(card);

    const modal = await screen.findByRole('dialog');

    expect(within(modal).getByText('Clonar repositorio:')).toBeInTheDocument();
    expect(within(modal).getByText('VISITAR GITHUB')).toBeInTheDocument();
  });

  it('uses rate-limit headers to show a real retry hint', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      status: 429,
      headers: { get: name => name === 'retry-after' ? '42' : null },
      json: vi.fn()
    }));

    render(<App />);

    expect(
      await screen.findByText(/Rate limit reached.*Try again in 42s/i)
    ).toBeInTheDocument();
  });

  it('recovers legacy VS Code bookmark ids after the snapshot refresh', () => {
    localStorage.setItem('opy_bookmarks', JSON.stringify([618585145]));

    const bookmarks = readStoredBookmarks();

    expect(bookmarks).toHaveLength(1);
    expect(bookmarks[0].id).toBe(41881900);
  });

  it('labels the fallback dataset with its snapshot date', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(createGitHubResponse([], 429))
    );

    render(<App />);

    expect(
      await screen.findByText(/Offline sample · GitHub snapshot 2026-11-29/i)
    ).toBeInTheDocument();
  });

  it('leaves the bookmarks view when a search is submitted', async () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Show saved bookmarks/i }));

    expect(screen.getByText(/Showing Bookmarks \(0\)/i)).toBeInTheDocument();

    submitSearch('react');

    await waitFor(() => {
      expect(screen.queryByText(/Showing Bookmarks \(0\)/i)).not.toBeInTheDocument();
    });
  });

  it('resets all search criteria from the empty state', async () => {
    const repo = createValidRepo({ id: 900010, name: 'reset-repo' });
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(createGitHubResponse([repo]))
      .mockResolvedValueOnce(createGitHubResponse([]))
      .mockResolvedValueOnce(createGitHubResponse([repo]));

    vi.stubGlobal('fetch', fetchMock);

    render(<App />);

    await screen.findByRole('button', { name: /View details for reset-repo/i });

    fireEvent.click(screen.getByRole('button', { name: 'Learn' }));
    fireEvent.change(screen.getByLabelText('Filter by programming language'), {
      target: { value: 'python' }
    });
    fireEvent.change(screen.getByLabelText('Filter by stars'), {
      target: { value: '50000' }
    });
    submitSearch('impossible-query');

    expect(await screen.findByText('No projects found')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Reset search' }));

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Search projects...')).toHaveValue('');
      expect(screen.getByLabelText('Filter by programming language')).toHaveValue('all');
      expect(screen.getByLabelText('Filter by stars')).toHaveValue('0');
      expect(screen.getByRole('button', { name: 'Learn' })).not.toHaveClass('active');
      expect(fetchMock).toHaveBeenCalledTimes(3);
    });

    const resetUrl = decodeURIComponent(fetchMock.mock.calls.at(-1)[0]);

    expect(resetUrl).toContain('stars:>=1000');
    expect(resetUrl).toContain('pushed:>=');
    expect(resetUrl).toContain('archived:false');
    expect(resetUrl).toContain('sort=stars');
    expect(resetUrl).toContain('order=desc');
    expect(resetUrl).not.toContain('impossible-query');
    expect(resetUrl).not.toContain('topic:education');
    expect(resetUrl).not.toContain('language:python');
    expect(resetUrl).not.toContain('stars:>=50000');
  });
});

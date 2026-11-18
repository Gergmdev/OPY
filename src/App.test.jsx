
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import App, { readStoredBookmarks } from './App';

// Creates a complete repository snapshot matching GitHub's data structure.
const createValidRepo = (overrides = {}) => ({
  id: 618585145,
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

describe('OPY Comprehensive Tests', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    vi.unstubAllGlobals();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('toggles bookmarks and persists to localStorage', async () => {
    render(<App />);

    const bookmarkButtons = await screen.findAllByLabelText(
      /Bookmark/i,
      {},
      { timeout: 5000 }
    );

    const firstBtn = bookmarkButtons[0];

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
    expect(bookmarks.some(b => b.id === 618585145)).toBe(true);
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
    expect(bookmarks.some(b => b.id === 618585145)).toBe(true);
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
      await screen.findByText(/GitHub API error \(500\).*Displaying latest results/i)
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
      await screen.findByText(/Connection issue.*Displaying latest results/i)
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
});

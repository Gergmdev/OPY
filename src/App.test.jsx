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
    vi.clearAllMocks();
    vi.unstubAllGlobals();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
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
      name: /Ver marcadores guardados/i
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
      updated_at: 'not-a-valid-date'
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
});

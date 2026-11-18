
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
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

describe('OPY Comprehensive Tests', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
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

    // Seed a valid legacy snapshot.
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
});

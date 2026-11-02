import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import App from './App';

describe('OPY Comprehensive Tests', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('toggles bookmarks and persists to localStorage', async () => {
    render(<App />);
    
    // Wait for repositories to load (fallback data)
    const bookmarkButtons = await screen.findAllByLabelText(/Bookmark/i, {}, { timeout: 5000 });
    const firstBtn = bookmarkButtons[0];
    
    // Click the button
    fireEvent.click(firstBtn);
    
    const saved = JSON.parse(localStorage.getItem('opy_bookmarks'));
    expect(saved.ids.length).toBeGreaterThan(0);
    
    // Unbookmark
    fireEvent.click(firstBtn);
    const updated = JSON.parse(localStorage.getItem('opy_bookmarks'));
    expect(updated.ids).toEqual([]);
  });

  it('updates search query state', () => {
    render(<App />);
    const input = screen.getByPlaceholderText('Search projects...');
    fireEvent.change(input, { target: { value: 'rust' } });
    expect(input.value).toBe('rust');
  });

  it('keyboard accessibility: RepoCard can be opened with Enter key', async () => {
    render(<App />);
    const card = await screen.findByRole('button', { name: /View details for react/i });
    
    fireEvent.keyDown(card, { key: 'Enter', code: 'Enter' });
    
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});

import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import App from './App';

describe('OPY App', () => {
  it('renders correctly', async () => {
    render(<App />);
    expect(screen.getByText(/Find, Fork, Build./i)).toBeInTheDocument();
  });

  it('displays fallback repositories when API fails', async () => {
    // Mock fetch to fail
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject('API Down')));
    
    render(<App />);
    
    await waitFor(() => {
      expect(screen.getByText(/Mostrando datos locales/i)).toBeInTheDocument();
    });
  });
});

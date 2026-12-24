import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import App from '../../App';
import Contact from '../../components/Contact';

beforeEach(() => {
  vi.restoreAllMocks();
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
});

describe('Accessibility', () => {
  it('starts with a link that skips to the main content', () => {
    const { container } = render(<App />);
    const firstStop = container.querySelector('a, button, input, textarea');
    expect(firstStop).toBe(screen.getByRole('link', { name: 'Skip to content' }));
    expect(firstStop).toHaveAttribute('href', '#main');
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main');
    expect(screen.getByRole('main')).toHaveAttribute('tabindex', '-1');
  });

  it.each(['banner', 'contentinfo'])('moves focus to the chosen section from the %s', (landmark) => {
    render(<App />);
    const link = Array.from(screen.getByRole(landmark).querySelectorAll('button')).find((b) => b.textContent?.trim() === 'Contact')!;
    link.focus();
    fireEvent.click(link);
    expect(window.scrollTo).toHaveBeenCalled();
    expect(screen.getByRole('heading', { name: 'Contact Us' })).toHaveFocus();
  });

  it.each([
    [true, 'Message sent successfully!'],
    [false, 'Something went wrong'],
  ])('announces the contact form result (sent: %s)', async (ok, message) => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({ ok } as Response);
    render(<Contact />);
    fireEvent.submit(screen.getByRole('button', { name: 'Send Message' }).closest('form')!);
    expect(await screen.findByRole('alert')).toHaveTextContent(message);
  });
});

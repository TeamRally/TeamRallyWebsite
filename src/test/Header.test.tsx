import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Header from '../../components/Header';

const mockOnOpenWaitlist = vi.fn();

beforeEach(() => {
  mockOnOpenWaitlist.mockClear();
});

describe('Header', () => {
  it('renders logo and brand name', () => {
    render(<Header onOpenWaitlist={mockOnOpenWaitlist} />);
    expect(screen.getByAltText('TeamRally Logo')).toBeInTheDocument();
    expect(screen.getByText('TeamRally')).toBeInTheDocument();
  });

  it('renders desktop nav links', () => {
    render(<Header onOpenWaitlist={mockOnOpenWaitlist} />);
    expect(screen.getByRole('button', { name: 'Home' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'About' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Features' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Contact' })).toBeInTheDocument();
  });

  it('calls onOpenWaitlist when Join the Waitlist is clicked', () => {
    render(<Header onOpenWaitlist={mockOnOpenWaitlist} />);
    const buttons = screen.getAllByText('Join the Waitlist');
    fireEvent.click(buttons[0]);
    expect(mockOnOpenWaitlist).toHaveBeenCalledTimes(1);
  });

  it('toggles mobile menu when hamburger button is clicked', () => {
    render(<Header onOpenWaitlist={mockOnOpenWaitlist} />);
    const hamburger = screen.getByRole('button', { name: 'Toggle navigation menu' });
    expect(hamburger).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(hamburger);
    expect(hamburger).toHaveAttribute('aria-expanded', 'true');
  });

  it('closes mobile menu when Escape is pressed', () => {
    render(<Header onOpenWaitlist={mockOnOpenWaitlist} />);
    const hamburger = screen.getByRole('button', { name: 'Toggle navigation menu' });
    fireEvent.click(hamburger);
    expect(hamburger).toHaveAttribute('aria-expanded', 'true');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(hamburger).toHaveAttribute('aria-expanded', 'false');
  });

  it('stays open when the clicked element is removed from the nav mid-click', () => {
    const { container } = render(<Header onOpenWaitlist={mockOnOpenWaitlist} />);
    const hamburger = screen.getByRole('button', { name: 'Toggle navigation menu' });
    fireEvent.click(hamburger);

    // In a real browser, tapping the hamburger swaps its icon before the click reaches
    // the document listener. Recreate that by detaching the target while it bubbles.
    const icon = document.createElement('span');
    container.querySelector('nav')!.appendChild(icon);
    container.addEventListener('click', () => icon.remove(), { once: true });
    fireEvent.click(icon);

    expect(icon.isConnected).toBe(false);
    expect(hamburger).toHaveAttribute('aria-expanded', 'true');
  });

  it('closes mobile menu when the window becomes desktop width', () => {
    render(<Header onOpenWaitlist={mockOnOpenWaitlist} />);
    const hamburger = screen.getByRole('button', { name: 'Toggle navigation menu' });
    const originalWidth = window.innerWidth;
    try {
      window.innerWidth = 667;
      fireEvent.click(hamburger);
      fireEvent(window, new Event('resize'));
      expect(hamburger).toHaveAttribute('aria-expanded', 'true');

      window.innerWidth = 1024;
      fireEvent(window, new Event('resize'));
      expect(hamburger).toHaveAttribute('aria-expanded', 'false');
    } finally {
      window.innerWidth = originalWidth;
    }
  });

  it('moves focus to the hamburger before opening the waitlist from the mobile menu', () => {
    let focusedOnOpen: Element | null = null;
    render(<Header onOpenWaitlist={() => { focusedOnOpen = document.activeElement; }} />);
    const hamburger = screen.getByRole('button', { name: 'Toggle navigation menu' });
    fireEvent.click(hamburger);
    const menuButton = screen.getAllByRole('button', { name: 'Join the Waitlist' })[1];
    menuButton.focus();
    fireEvent.click(menuButton);
    expect(focusedOnOpen).toBe(hamburger);
  });

  it('closes mobile menu when clicking outside the nav', () => {
    render(<Header onOpenWaitlist={mockOnOpenWaitlist} />);
    const hamburger = screen.getByRole('button', { name: 'Toggle navigation menu' });
    fireEvent.click(hamburger);
    fireEvent.click(document.body);
    expect(hamburger).toHaveAttribute('aria-expanded', 'false');
  });
});

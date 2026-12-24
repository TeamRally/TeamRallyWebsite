import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Waitlist from '../../components/Waitlist';

const mockOnClose = vi.fn();

beforeEach(() => {
  mockOnClose.mockClear();
  vi.restoreAllMocks();
});

describe('Waitlist', () => {
  it('renders nothing when closed', () => {
    const { container } = render(<Waitlist isOpen={false} onClose={mockOnClose} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders the form when open', () => {
    render(<Waitlist isOpen={true} onClose={mockOnClose} />);
    expect(screen.getByRole('heading', { name: 'Join the Waitlist' })).toBeInTheDocument();
    expect(screen.getByLabelText('Email address')).toBeInTheDocument();
    expect(screen.getByLabelText('First Name')).toBeInTheDocument();
  });

  it('calls onClose when the X button is clicked', () => {
    render(<Waitlist isOpen={true} onClose={mockOnClose} />);
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when Escape key is pressed', () => {
    render(<Waitlist isOpen={true} onClose={mockOnClose} />);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('shows error message on failed submission', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValueOnce({ ok: false } as Response);

    render(<Waitlist isOpen={true} onClose={mockOnClose} />);

    fireEvent.submit(screen.getByRole('button', { name: /join the waitlist/i }).closest('form')!);

    await waitFor(() => {
      expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    });
  });

  it('shows success state on successful submission', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValueOnce({ ok: true } as Response);

    render(<Waitlist isOpen={true} onClose={mockOnClose} />);

    fireEvent.submit(screen.getByRole('button', { name: /join the waitlist/i }).closest('form')!);

    await waitFor(() => {
      expect(screen.getByText("You're on the list!")).toBeInTheDocument();
    });
  });

  it('greets the user by first name after a successful submission', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValueOnce({ ok: true } as Response);

    render(<Waitlist isOpen={true} onClose={mockOnClose} />);
    fireEvent.change(screen.getByLabelText('First Name'), { target: { value: 'Sam' } });
    fireEvent.submit(screen.getByLabelText('First Name').closest('form')!);

    expect(await screen.findByText('Thanks for joining the waitlist, Sam!')).toBeInTheDocument();
  });

  it('is a labelled dialog that keeps Tab focus inside', () => {
    render(<Waitlist isOpen={true} onClose={mockOnClose} />);
    expect(screen.getByRole('dialog', { name: 'Join the Waitlist' })).toBeInTheDocument();

    const close = screen.getByRole('button', { name: 'Close' });
    const submit = screen.getByRole('button', { name: 'Join the Waitlist' });
    submit.focus();
    fireEvent.keyDown(submit, { key: 'Tab' });
    expect(close).toHaveFocus();
    fireEvent.keyDown(close, { key: 'Tab', shiftKey: true });
    expect(submit).toHaveFocus();
  });

  it('returns focus to the opener when closed', () => {
    const opener = document.createElement('button');
    document.body.appendChild(opener);
    opener.focus();
    const { rerender } = render(<Waitlist isOpen={true} onClose={mockOnClose} />);
    screen.getByLabelText('First Name').focus();
    rerender(<Waitlist isOpen={false} onClose={mockOnClose} />);
    expect(opener).toHaveFocus();
    opener.remove();
  });

  it('stays open while sending, then shows the result', async () => {
    let respond!: (response: Response) => void;
    vi.spyOn(global, 'fetch').mockReturnValueOnce(new Promise((resolve) => { respond = resolve; }));

    const { container } = render(<Waitlist isOpen={true} onClose={mockOnClose} />);
    fireEvent.submit(screen.getByLabelText('First Name').closest('form')!);

    fireEvent.keyDown(document, { key: 'Escape' });
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    fireEvent.click(container.firstElementChild!);
    expect(mockOnClose).not.toHaveBeenCalled();

    respond({ ok: false, status: 500 } as Response);
    expect(await screen.findByText('Something went wrong')).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['a rejected form', () => Promise.resolve({ ok: false, status: 422 } as Response), /check your information/i],
    ['a server error', () => Promise.resolve({ ok: false, status: 500 } as Response), /this one's on us/i],
    ['no connection', () => Promise.reject(new TypeError('Failed to fetch')), /check your internet connection/i],
  ])('explains the problem after %s', async (_name, response, message) => {
    vi.spyOn(global, 'fetch').mockImplementationOnce(response);

    render(<Waitlist isOpen={true} onClose={mockOnClose} />);
    fireEvent.submit(screen.getByLabelText('First Name').closest('form')!);

    expect(await screen.findByText(message)).toBeInTheDocument();
  });

  it('gives up on a stalled connection', async () => {
    vi.useFakeTimers();
    try {
      vi.spyOn(global, 'fetch').mockImplementationOnce((_url, init) => new Promise((_resolve, reject) => {
        init!.signal!.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')));
      }));

      render(<Waitlist isOpen={true} onClose={mockOnClose} />);
      fireEvent.submit(screen.getByLabelText('First Name').closest('form')!);
      await act(() => vi.advanceTimersByTimeAsync(15000));

      expect(screen.getByText(/check your internet connection/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Close' })).toBeEnabled();
    } finally {
      vi.useRealTimers();
    }
  });

  it('rejects names made only of spaces and trims the rest', async () => {
    const fetchMock = vi.spyOn(global, 'fetch').mockResolvedValueOnce({ ok: true } as Response);

    render(<Waitlist isOpen={true} onClose={mockOnClose} />);
    for (const label of ['First Name', 'Last Name']) {
      const input = screen.getByLabelText<HTMLInputElement>(label);
      fireEvent.change(input, { target: { value: '   ' } });
      expect(input.checkValidity()).toBe(false);
      fireEvent.change(input, { target: { value: ' Mary Ann ' } });
      expect(input.checkValidity()).toBe(true);
    }
    fireEvent.submit(screen.getByLabelText('First Name').closest('form')!);

    expect(await screen.findByText('Thanks for joining the waitlist, Mary Ann!')).toBeInTheDocument();
    expect(JSON.parse(fetchMock.mock.calls[0][1]!.body as string)).toMatchObject({ firstName: 'Mary Ann', lastName: 'Mary Ann' });
  });

  it('only accepts a state from the list', async () => {
    const fetchMock = vi.spyOn(global, 'fetch').mockResolvedValueOnce({ ok: true } as Response);

    render(<Waitlist isOpen={true} onClose={mockOnClose} />);
    const state = screen.getByRole<HTMLSelectElement>('combobox', { name: 'State of residence' });
    const names = Array.from(state.options).map((option) => option.value).filter(Boolean);
    // 50 states, DC, 5 territories and "Outside the US"
    expect(new Set(names).size).toBe(57);
    expect(names).toHaveLength(57);

    expect(state.checkValidity()).toBe(false);
    fireEvent.change(state, { target: { value: 'Minnesota' } });
    expect(state.checkValidity()).toBe(true);

    fireEvent.submit(state.closest('form')!);
    await screen.findByText("You're on the list!");
    expect(JSON.parse(fetchMock.mock.calls[0][1]!.body as string)).toMatchObject({ state: 'Minnesota' });
  });
});

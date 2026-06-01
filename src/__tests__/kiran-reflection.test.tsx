import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { KiranReflection } from '@/components/kiran/KiranReflection';

// Mock framer-motion to avoid animation timing issues
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: Record<string, unknown>) => <div {...props}>{children}</div>,
    h1: ({ children, ...props }: Record<string, unknown>) => <h1 {...props}>{children}</h1>,
    p: ({ children, ...props }: Record<string, unknown>) => <p {...props}>{children}</p>,
    button: ({ children, ...props }: Record<string, unknown>) => (
      <button {...props}>{children}</button>
    ),
  },
  AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

const STORAGE_KEY = 'maut-ka-mela-reflections';

beforeEach(() => {
  localStorage.clear();
  vi.useRealTimers();
});

describe('KiranReflection — integration', () => {
  it('renders the section title', () => {
    render(<KiranReflection />);
    expect(screen.getByText('kiran')).toBeInTheDocument();
  });

  it('displays the first kiran question', () => {
    render(<KiranReflection />);
    expect(screen.getByText('toh uske aage kya hai?')).toBeInTheDocument();
  });

  it('shows textarea for answer input', () => {
    render(<KiranReflection />);
    const textarea = screen.getByPlaceholderText('...');
    expect(textarea).toBeInTheDocument();
  });

  it('submit button appears only when answer has content', () => {
    render(<KiranReflection />);

    expect(screen.queryByText('chhod do')).not.toBeInTheDocument();

    const textarea = screen.getByPlaceholderText('...');
    fireEvent.change(textarea, { target: { value: 'some reflection' } });

    expect(screen.getByText('chhod do')).toBeInTheDocument();
  });

  it('submit button does not appear for whitespace-only input', () => {
    render(<KiranReflection />);

    const textarea = screen.getByPlaceholderText('...');
    fireEvent.change(textarea, { target: { value: '   ' } });

    expect(screen.queryByText('chhod do')).not.toBeInTheDocument();
  });

  it('saves reflection to localStorage on submit', () => {
    vi.useFakeTimers();
    render(<KiranReflection />);

    const textarea = screen.getByPlaceholderText('...');
    fireEvent.change(textarea, { target: { value: 'my deep answer' } });

    const submitBtn = screen.getByText('chhod do');
    fireEvent.click(submitBtn);

    // Verify submission message
    expect(screen.getByText('sambhal ke rakha hai')).toBeInTheDocument();

    // Verify localStorage
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    expect(stored).toHaveLength(1);
    expect(stored[0].answer).toBe('my deep answer');
    expect(stored[0].question).toBe('toh uske aage kya hai?');

    vi.useRealTimers();
  });

  it('advances to next question after submission timeout', () => {
    vi.useFakeTimers();
    render(<KiranReflection />);

    const textarea = screen.getByPlaceholderText('...');
    fireEvent.change(textarea, { target: { value: 'answer one' } });
    fireEvent.click(screen.getByText('chhod do'));

    // Advance past the 3s timeout
    act(() => {
      vi.advanceTimersByTime(3000);
    });

    // Should show next question
    expect(screen.getByText('kya uske aage soch daiyra bhi chun paaegi?')).toBeInTheDocument();
    // Textarea should be cleared
    expect((screen.getByPlaceholderText('...') as HTMLTextAreaElement).value).toBe('');

    vi.useRealTimers();
  });

  it('shows history of previous reflections', () => {
    // Pre-populate localStorage
    const existing = [
      { id: '1', question: 'q1', answer: 'old answer 1', timestamp: Date.now() - 1000 },
      { id: '2', question: 'q2', answer: 'old answer 2', timestamp: Date.now() - 500 },
    ];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));

    render(<KiranReflection />);

    expect(screen.getByText('purani kiran')).toBeInTheDocument();
    expect(screen.getByText('old answer 1')).toBeInTheDocument();
    expect(screen.getByText('old answer 2')).toBeInTheDocument();
  });

  it('limits history display to last 5 entries', () => {
    const many = Array.from({ length: 8 }, (_, i) => ({
      id: `id-${i}`,
      question: `q${i}`,
      answer: `answer ${i}`,
      timestamp: Date.now() - (8 - i) * 1000,
    }));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(many));

    render(<KiranReflection />);

    // Last 5 should be visible (answers 3-7)
    for (let i = 3; i < 8; i++) {
      expect(screen.getByText(`answer ${i}`)).toBeInTheDocument();
    }
    // First 3 should not be visible
    for (let i = 0; i < 3; i++) {
      expect(screen.queryByText(`answer ${i}`)).not.toBeInTheDocument();
    }
  });

  it('cycles back to first question after last one', () => {
    vi.useFakeTimers();
    render(<KiranReflection />);

    // There are 4 kiran questions, submit 4 times to cycle
    for (let i = 0; i < 4; i++) {
      const textarea = screen.getByPlaceholderText('...');
      fireEvent.change(textarea, { target: { value: `answer ${i}` } });
      fireEvent.click(screen.getByText('chhod do'));
      act(() => {
        vi.advanceTimersByTime(3000);
      });
    }

    // Should be back to first question
    expect(screen.getByText('toh uske aage kya hai?')).toBeInTheDocument();

    vi.useRealTimers();
  });

  it('handles corrupted localStorage gracefully', () => {
    localStorage.setItem(STORAGE_KEY, '{bad json');
    render(<KiranReflection />);

    // Should render without crashing, showing first question
    expect(screen.getByText('kiran')).toBeInTheDocument();
    expect(screen.getByText('toh uske aage kya hai?')).toBeInTheDocument();
    // No history section should appear
    expect(screen.queryByText('purani kiran')).not.toBeInTheDocument();
  });

  it('ignores rapid double-click on submit', () => {
    vi.useFakeTimers();
    render(<KiranReflection />);

    const textarea = screen.getByPlaceholderText('...');
    fireEvent.change(textarea, { target: { value: 'my answer' } });

    const submitBtn = screen.getByText('chhod do');
    fireEvent.click(submitBtn);
    fireEvent.click(submitBtn); // double-click

    // Should only save once
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    expect(stored).toHaveLength(1);

    vi.useRealTimers();
  });
});

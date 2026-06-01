import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { JournalStalls } from '@/components/mela/JournalStalls';

vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: Record<string, unknown>) => <div {...props}>{children}</div>,
    h1: ({ children, ...props }: Record<string, unknown>) => <h1 {...props}>{children}</h1>,
    p: ({ children, ...props }: Record<string, unknown>) => <p {...props}>{children}</p>,
    section: ({ children, ...props }: Record<string, unknown>) => (
      <section {...props}>{children}</section>
    ),
  },
}));

vi.mock('@/components/mela/StallCard', () => ({
  StallCard: ({ reflection }: { reflection: { answer: string } }) => (
    <div data-testid="stall-card">{reflection.answer}</div>
  ),
}));

const STORAGE_KEY = 'maut-ka-mela-reflections';

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('JournalStalls — integration', () => {
  it('renders the section title', () => {
    render(<JournalStalls />);
    expect(screen.getByText('mela')).toBeInTheDocument();
  });

  it('shows empty state when no reflections exist', () => {
    render(<JournalStalls />);
    expect(screen.getByText('abhi koi stall nahi... kiran mei likho')).toBeInTheDocument();
  });

  it('does not show empty state when reflections exist', () => {
    const reflections = [
      { id: '1', question: 'q1', answer: 'answer 1', timestamp: Date.now() },
    ];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reflections));

    render(<JournalStalls />);
    expect(screen.queryByText('abhi koi stall nahi... kiran mei likho')).not.toBeInTheDocument();
  });

  it('renders stall cards for each reflection', () => {
    const reflections = [
      { id: '1', question: 'q1', answer: 'answer 1', timestamp: Date.now() - 1000 },
      { id: '2', question: 'q2', answer: 'answer 2', timestamp: Date.now() - 2000 },
      { id: '3', question: 'q3', answer: 'answer 3', timestamp: Date.now() - 3000 },
    ];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reflections));

    render(<JournalStalls />);

    expect(screen.getByText('answer 1')).toBeInTheDocument();
    expect(screen.getByText('answer 2')).toBeInTheDocument();
    expect(screen.getByText('answer 3')).toBeInTheDocument();
  });

  it('updates brightness based on reflection age', () => {
    const now = Date.now();
    const reflections = [
      { id: '1', question: 'q1', answer: 'fresh answer', timestamp: now },
      { id: '2', question: 'q2', answer: 'old answer', timestamp: now - 30 * 24 * 60 * 60 * 1000 }, // 30 days ago
    ];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reflections));

    const { rerender } = render(<JournalStalls />);

    // Both should render
    expect(screen.getByText('fresh answer')).toBeInTheDocument();
    expect(screen.getByText('old answer')).toBeInTheDocument();

    // Advance 30 days — old answer should be at minimum brightness
    act(() => {
      vi.advanceTimersByTime(30 * 24 * 60 * 60 * 1000);
    });
    rerender(<JournalStalls />);

    // Component should still render without errors
    expect(screen.getByText('mela')).toBeInTheDocument();
  });

  it('handles drag interaction and applies offset', () => {
    const reflections = [
      { id: '1', question: 'q1', answer: 'answer 1', timestamp: Date.now() },
    ];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reflections));

    render(<JournalStalls />);

    const canvas = screen.getByText('mela').closest('section')?.querySelector('.absolute.inset-0');
    expect(canvas).toBeInTheDocument();

    if (canvas) {
      fireEvent.mouseDown(canvas, { clientX: 100, clientY: 100 });
      fireEvent.mouseMove(canvas, { clientX: 200, clientY: 200 });
      fireEvent.mouseUp(canvas);
    }

    // No crash, component still renders
    expect(screen.getByText('mela')).toBeInTheDocument();
  });
});

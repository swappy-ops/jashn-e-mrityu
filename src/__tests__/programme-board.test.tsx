import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ProgrammeBoard } from '@/components/maidan/ProgrammeBoard';

vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: Record<string, unknown>) => <div {...props}>{children}</div>,
  },
}));

vi.mock('@/lib/mouse-store', () => ({
  mouseRef: { current: { x: 0, y: 0 } },
}));

describe('ProgrammeBoard — integration', () => {
  it('renders the board title', () => {
    render(<ProgrammeBoard />);
    expect(screen.getByText('aaj ka kaaryakram')).toBeInTheDocument();
  });

  it('renders all programme events', () => {
    render(<ProgrammeBoard />);

    const events = [
      'sammelan',
      'kaaryakram',
      'rangmanch',
      'sankoch',
      'santushti',
      'ghaav',
      'jhamela',
      'jugalbandi',
    ];

    for (const title of events) {
      expect(screen.getByText(title)).toBeInTheDocument();
    }
  });

  it('renders event subtitles', () => {
    render(<ProgrammeBoard />);

    const subtitles = [
      'aaj maidan mein',
      'mela sampradaanit karta hai',
      'zindagi ka',
      'mrityu ko mila',
      'zindagi ko mila',
      'elaaj ka faaidamand',
      'kal ka',
      'zindagi aur maut ki',
    ];

    for (const subtitle of subtitles) {
      expect(screen.getByText(subtitle)).toBeInTheDocument();
    }
  });

  it('applies correct type-based styling classes', () => {
    render(<ProgrammeBoard />);

    // life events should have text-amber
    const sammelan = screen.getByText('sammelan');
    expect(sammelan.className).toContain('text-amber');

    // death events should have text-blue-grey
    const sankoch = screen.getByText('sankoch');
    expect(sankoch.className).toContain('text-blue-grey');

    // liminal events should have text-text-secondary
    const ghaav = screen.getByText('ghaav');
    expect(ghaav.className).toContain('text-text-secondary');
  });

  it('renders events in order from poem-data', () => {
    render(<ProgrammeBoard />);

    const expectedOrder = [
      'sammelan',
      'kaaryakram',
      'rangmanch',
      'sankoch',
      'santushti',
      'ghaav',
      'jhamela',
      'jugalbandi',
    ];

    // Get all event title elements by their known class pattern
    const titles = expectedOrder.map((title) => screen.getByText(title));
    const domOrder = titles.map((el) => el.textContent);
    expect(domOrder).toEqual(expectedOrder);
  });
});

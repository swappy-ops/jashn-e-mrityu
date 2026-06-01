import { describe, it, expect, vi, afterEach } from 'vitest';
import { throttle, lerp, clamp, mapRange } from '@/lib/utils';

describe('utils.ts — throttle', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('executes function immediately on first call', () => {
    vi.useFakeTimers();
    const fn = vi.fn();
    const throttled = throttle(fn, 100);
    throttled();
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('ignores calls within throttle window', () => {
    vi.useFakeTimers();
    const fn = vi.fn();
    const throttled = throttle(fn, 100);
    throttled();
    throttled();
    throttled();
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('allows call after throttle window expires', () => {
    vi.useFakeTimers();
    const fn = vi.fn();
    const throttled = throttle(fn, 100);
    throttled();
    vi.advanceTimersByTime(100);
    throttled();
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('passes arguments to wrapped function', () => {
    vi.useFakeTimers();
    const fn = vi.fn();
    const throttled = throttle(fn, 100);
    throttled('a', 1);
    expect(fn).toHaveBeenCalledWith('a', 1);
  });

  it('uses latest call arguments after window expires', () => {
    vi.useFakeTimers();
    const fn = vi.fn();
    const throttled = throttle(fn, 100);
    throttled('first');
    vi.advanceTimersByTime(100);
    throttled('second');
    expect(fn).toHaveBeenNthCalledWith(1, 'first');
    expect(fn).toHaveBeenNthCalledWith(2, 'second');
  });

  it('handles zero limit', () => {
    vi.useFakeTimers();
    const fn = vi.fn();
    const throttled = throttle(fn, 0);
    throttled();
    vi.advanceTimersByTime(0);
    throttled();
    expect(fn).toHaveBeenCalledTimes(2);
  });
});

describe('utils.ts — lerp', () => {
  it('returns start when t=0', () => {
    expect(lerp(10, 20, 0)).toBe(10);
  });

  it('returns end when t=1', () => {
    expect(lerp(10, 20, 1)).toBe(20);
  });

  it('returns midpoint when t=0.5', () => {
    expect(lerp(0, 10, 0.5)).toBe(5);
  });

  it('handles negative ranges', () => {
    expect(lerp(-10, 10, 0.5)).toBe(0);
  });

  it('handles t outside [0,1] — extrapolation', () => {
    expect(lerp(0, 10, 2)).toBe(20);
    expect(lerp(0, 10, -1)).toBe(-10);
  });

  it('handles floating point precision', () => {
    const result = lerp(0, 1, 1 / 3);
    expect(result).toBeCloseTo(0.333333, 4);
  });
});

describe('utils.ts — clamp', () => {
  it('returns value when within range', () => {
    expect(clamp(5, 0, 10)).toBe(5);
  });

  it('returns min when value below range', () => {
    expect(clamp(-5, 0, 10)).toBe(0);
  });

  it('returns max when value above range', () => {
    expect(clamp(15, 0, 10)).toBe(10);
  });

  it('returns min when value equals min', () => {
    expect(clamp(0, 0, 10)).toBe(0);
  });

  it('returns max when value equals max', () => {
    expect(clamp(10, 0, 10)).toBe(10);
  });

  it('handles negative ranges', () => {
    expect(clamp(-5, -10, -1)).toBe(-5);
    expect(clamp(-20, -10, -1)).toBe(-10);
    expect(clamp(0, -10, -1)).toBe(-1);
  });

  it('handles inverted min/max (min > max)', () => {
    // Math.max(val, min) then Math.min(result, max)
    // clamp(5, 10, 0) => Math.min(Math.max(5, 10), 0) => Math.min(10, 0) => 0
    expect(clamp(5, 10, 0)).toBe(0);
  });
});

describe('utils.ts — mapRange', () => {
  it('maps value proportionally between ranges', () => {
    expect(mapRange(5, 0, 10, 0, 100)).toBe(50);
  });

  it('maps min input to min output', () => {
    expect(mapRange(0, 0, 10, 0, 100)).toBe(0);
  });

  it('maps max input to max output', () => {
    expect(mapRange(10, 0, 10, 0, 100)).toBe(100);
  });

  it('handles negative input range', () => {
    expect(mapRange(0, -10, 10, 0, 100)).toBe(50);
  });

  it('handles reversed output range', () => {
    expect(mapRange(5, 0, 10, 100, 0)).toBe(50);
  });

  it('handles both ranges reversed', () => {
    expect(mapRange(5, 10, 0, 100, 0)).toBe(50);
  });

  it('returns Infinity when inMin === inMax and value != inMin', () => {
    // (5-10)*(100-0)/(10-10) = -5*100/0 = -Infinity
    expect(mapRange(5, 10, 10, 0, 100)).toBe(-Infinity);
  });

  it('returns NaN when inMin === inMax and value === inMin', () => {
    // (10-10)*(100-0)/(10-10) = 0*100/0 = NaN
    expect(mapRange(10, 10, 10, 0, 100)).toBeNaN();
  });

  it('handles floating point ranges', () => {
    const result = mapRange(0.5, 0, 1, 0, Math.PI);
    expect(result).toBeCloseTo(Math.PI / 2, 4);
  });
});

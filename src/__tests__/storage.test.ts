import { describe, it, expect, beforeEach } from 'vitest';
import { saveReflection, getReflections, deleteReflection } from '@/lib/storage';

const STORAGE_KEY = 'maut-ka-mela-reflections';

beforeEach(() => {
  localStorage.clear();
});

describe('storage.ts — CRUD', () => {
  it('saveReflection creates reflection with correct shape', () => {
    const r = saveReflection('question?', 'answer.');
    expect(r).toHaveProperty('id');
    expect(r).toHaveProperty('question', 'question?');
    expect(r).toHaveProperty('answer', 'answer.');
    expect(r).toHaveProperty('timestamp');
    expect(typeof r.id).toBe('string');
    expect(r.id.length).toBeGreaterThan(0);
    expect(typeof r.timestamp).toBe('number');
  });

  it('saveReflection persists to localStorage', () => {
    saveReflection('q1', 'a1');
    const raw = localStorage.getItem(STORAGE_KEY);
    expect(raw).not.toBeNull();
    const parsed = JSON.parse(raw!);
    expect(parsed).toHaveLength(1);
    expect(parsed[0].question).toBe('q1');
  });

  it('getReflections returns saved reflections', () => {
    saveReflection('q1', 'a1');
    saveReflection('q2', 'a2');
    const all = getReflections();
    expect(all).toHaveLength(2);
    expect(all[0].question).toBe('q1');
    expect(all[1].question).toBe('q2');
  });

  it('getReflections returns empty array when nothing saved', () => {
    expect(getReflections()).toEqual([]);
  });

  it('deleteReflection removes by id', () => {
    const r1 = saveReflection('q1', 'a1');
    const r2 = saveReflection('q2', 'a2');
    const r3 = saveReflection('q3', 'a3');

    deleteReflection(r2.id);

    const remaining = getReflections();
    expect(remaining).toHaveLength(2);
    expect(remaining.find((r) => r.id === r2.id)).toBeUndefined();
    expect(remaining.find((r) => r.id === r1.id)).toBeDefined();
    expect(remaining.find((r) => r.id === r3.id)).toBeDefined();
  });

  it('deleteReflection is no-op for non-existent id', () => {
    saveReflection('q1', 'a1');
    deleteReflection('non-existent-id');
    expect(getReflections()).toHaveLength(1);
  });

  it('deleteReflection is no-op for empty string id', () => {
    saveReflection('q1', 'a1');
    deleteReflection('');
    expect(getReflections()).toHaveLength(1);
  });

  it('deleteReflection on last item returns empty', () => {
    const r = saveReflection('q1', 'a1');
    deleteReflection(r.id);
    expect(getReflections()).toEqual([]);
  });
});

describe('storage.ts — edge cases', () => {
  it('handles empty question string', () => {
    const r = saveReflection('', 'answer');
    expect(r.question).toBe('');
  });

  it('handles empty answer string', () => {
    const r = saveReflection('question', '');
    expect(r.answer).toBe('');
  });

  it('handles special characters', () => {
    const special = '¿héllö wörld? — "test" \'test\' \n 😊';
    saveReflection(special, special);
    const [r] = getReflections();
    expect(r.question).toBe(special);
    expect(r.answer).toBe(special);
  });

  it('preserves order across multiple saves', () => {
    const questions = ['first', 'second', 'third'];
    questions.forEach((q) => saveReflection(q, q));
    const all = getReflections();
    expect(all.map((r) => r.question)).toEqual(questions);
  });

  it('generates unique ids on each save', () => {
    const ids = new Set<string>();
    for (let i = 0; i < 10; i++) {
      const r = saveReflection(`q${i}`, `a${i}`);
      ids.add(r.id);
    }
    expect(ids.size).toBe(10);
  });

  it('timestamps are monotonic (not strictly required but expected)', () => {
    const r1 = saveReflection('q1', 'a1');
    const r2 = saveReflection('q2', 'a2');
    expect(r2.timestamp).toBeGreaterThanOrEqual(r1.timestamp);
  });
});

describe('storage.ts — invalid/corrupted data resilience', () => {
  it('returns empty array when localStorage has null', () => {
    localStorage.setItem(STORAGE_KEY, null as unknown as string);
    expect(getReflections()).toEqual([]);
  });

  it('returns empty array when localStorage has undefined', () => {
    localStorage.setItem(STORAGE_KEY, undefined as unknown as string);
    expect(getReflections()).toEqual([]);
  });

  it('returns empty array on malformed JSON', () => {
    localStorage.setItem(STORAGE_KEY, '{bad json');
    expect(getReflections()).toEqual([]);
  });

  it('returns empty array on non-array JSON', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ not: 'array' }));
    expect(getReflections()).toEqual([]);
  });

  it('returns empty array on number literal', () => {
    localStorage.setItem(STORAGE_KEY, '42');
    expect(getReflections()).toEqual([]);
  });

  it('survives delete on corrupted data', () => {
    localStorage.setItem(STORAGE_KEY, '{bad json');
    expect(() => deleteReflection('any-id')).not.toThrow();
    expect(getReflections()).toEqual([]);
  });
});

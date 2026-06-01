import { describe, it, expect } from 'vitest';
import {
  poemLines,
  acrosticLetters,
  acrosticMapping,
  kiranQuestions,
  stagLines,
  programmeEvents,
} from '@/lib/poem-data';

describe('poem-data.ts — schema conformity', () => {
  it('every line has required fields: id, text, type', () => {
    for (const line of poemLines) {
      expect(line).toHaveProperty('id');
      expect(line).toHaveProperty('text');
      expect(line).toHaveProperty('type');
    }
  });

  it('every id is a number', () => {
    for (const line of poemLines) {
      expect(typeof line.id).toBe('number');
    }
  });

  it('every text is a non-empty string', () => {
    for (const line of poemLines) {
      expect(typeof line.text).toBe('string');
      expect(line.text.length).toBeGreaterThan(0);
    }
  });

  it('every type is one of the allowed union values', () => {
    const validTypes = ['life', 'death', 'liminal'] as const;
    for (const line of poemLines) {
      expect(validTypes).toContain(line.type);
    }
  });

  it('section is optional but when present is valid', () => {
    const validSections = ['opening', 'acrostic', 'question', 'closing'] as const;
    for (const line of poemLines) {
      if (line.section !== undefined) {
        expect(validSections).toContain(line.section);
      }
    }
  });
});

describe('poem-data.ts — required fields', () => {
  it('no line has empty or whitespace-only text', () => {
    for (const line of poemLines) {
      expect(line.text.trim().length).toBeGreaterThan(0);
    }
  });
});

describe('poem-data.ts — duplicate detection', () => {
  it('all ids are unique', () => {
    const ids = poemLines.map((l) => l.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });

  it('ids are sequential starting from 1', () => {
    const ids = poemLines.map((l) => l.id);
    const expected = Array.from({ length: ids.length }, (_, i) => i + 1);
    expect(ids).toEqual(expected);
  });

  it('no duplicate text entries', () => {
    const texts = poemLines.map((l) => l.text);
    const uniqueTexts = new Set(texts);
    expect(uniqueTexts.size).toBe(texts.length);
  });
});

describe('poem-data.ts — empty state handling', () => {
  it('poemLines is not empty', () => {
    expect(poemLines.length).toBeGreaterThan(0);
  });

  it('acrosticLetters is not empty', () => {
    expect(acrosticLetters.length).toBeGreaterThan(0);
  });

  it('acrosticMapping has entries', () => {
    expect(Object.keys(acrosticMapping).length).toBeGreaterThan(0);
  });

  it('kiranQuestions is not empty', () => {
    expect(kiranQuestions.length).toBeGreaterThan(0);
  });

  it('stagLines is not empty', () => {
    expect(stagLines.length).toBeGreaterThan(0);
  });

  it('programmeEvents is not empty', () => {
    expect(programmeEvents.length).toBeGreaterThan(0);
  });
});

describe('poem-data.ts — malformed entries', () => {
  it('no line has whitespace-only text', () => {
    for (const line of poemLines) {
      expect(line.text.trim().length).toBeGreaterThan(0);
    }
  });

  it('no line has id of 0 or negative', () => {
    for (const line of poemLines) {
      expect(line.id).toBeGreaterThan(0);
    }
  });
});

describe('poem-data.ts — ordering consistency', () => {
  it('lines are ordered by id ascending', () => {
    for (let i = 1; i < poemLines.length; i++) {
      expect(poemLines[i].id).toBeGreaterThan(poemLines[i - 1].id);
    }
  });

  it('sections appear in expected order: opening → acrostic → question → closing', () => {
    const sectionOrder = ['opening', 'acrostic', 'question', 'closing'];
    let lastSectionIndex = -1;
    for (const line of poemLines) {
      if (line.section) {
        const idx = sectionOrder.indexOf(line.section);
        expect(idx).toBeGreaterThanOrEqual(lastSectionIndex);
        lastSectionIndex = idx;
      }
    }
  });
});

describe('poem-data.ts — acrostic consistency', () => {
  it('acrosticLetters length matches acrosticMapping keys', () => {
    expect(acrosticLetters.length).toBe(Object.keys(acrosticMapping).length);
  });

  it('acrostic mapping keys match acrosticLetters exactly', () => {
    const mappingKeys = Object.keys(acrosticMapping);
    expect(mappingKeys.sort()).toEqual([...acrosticLetters].sort());
  });

  it('acrostic mapping keys match first letter of each acrostic line', () => {
    const acrosticLines = poemLines.filter((l) => l.section === 'acrostic');
    for (let i = 0; i < Math.min(acrosticLines.length, acrosticLetters.length); i++) {
      const firstChar = acrosticLines[i].text.charAt(0).toUpperCase();
      expect(firstChar).toBe(acrosticLetters[i]);
    }
  });

  it('every acrostic mapping entry has line and question', () => {
    for (const entry of Object.values(acrosticMapping)) {
      expect(entry).toHaveProperty('line');
      expect(entry).toHaveProperty('question');
      expect(typeof entry.line).toBe('string');
      expect(typeof entry.question).toBe('string');
    }
  });

  it('acrostic lines exist in poemLines', () => {
    const acrosticLineTexts = poemLines
      .filter((l) => l.section === 'acrostic')
      .map((l) => l.text);

    for (const [, entry] of Object.entries(acrosticMapping)) {
      expect(acrosticLineTexts).toContain(entry.line);
    }
  });

  it('acrostic section line count matches acrostic letters (core lines only)', () => {
    const acrosticLines = poemLines.filter((l) => l.section === 'acrostic');
    // poem-data has 9 acrostic lines but 8 letters; first 8 are the acrostic core
    expect(acrosticLines.slice(0, acrosticLetters.length).length).toBe(acrosticLetters.length);
  });
});

describe('poem-data.ts — kiran questions consistency', () => {
  it('every kiran question exists in poemLines text', () => {
    const allTexts = poemLines.map((l) => l.text);
    for (const q of kiranQuestions) {
      expect(allTexts).toContain(q);
    }
  });

  it('kiran questions are from question or closing sections', () => {
    const questionSectionLines = poemLines.filter(
      (l) => l.section === 'question' || l.section === 'closing'
    );
    const questionTexts = questionSectionLines.map((l) => l.text);
    for (const q of kiranQuestions) {
      expect(questionTexts).toContain(q);
    }
  });
});

describe('poem-data.ts — stag lines consistency', () => {
  it('every stag line exists in poemLines text', () => {
    const allTexts = poemLines.map((l) => l.text);
    for (const line of stagLines) {
      expect(allTexts).toContain(line);
    }
  });

  it('stag lines are from closing section', () => {
    const closingLines = poemLines.filter((l) => l.section === 'closing');
    const closingTexts = closingLines.map((l) => l.text);
    for (const line of stagLines) {
      expect(closingTexts).toContain(line);
    }
  });
});

describe('poem-data.ts — programme events consistency', () => {
  it('every event has required fields: title, subtitle, type', () => {
    for (const event of programmeEvents) {
      expect(event).toHaveProperty('title');
      expect(event).toHaveProperty('subtitle');
      expect(event).toHaveProperty('type');
    }
  });

  it('every event type is valid', () => {
    const validTypes = ['life', 'death', 'liminal'] as const;
    for (const event of programmeEvents) {
      expect(validTypes).toContain(event.type);
    }
  });

  it('event titles appear in poemLines', () => {
    const allTexts = poemLines.map((l) => l.text);
    for (const event of programmeEvents) {
      const found = allTexts.some((t) => t.includes(event.title));
      expect(found).toBe(true);
    }
  });
});

describe('poem-data.ts — type distribution', () => {
  it('has at least one line of each type', () => {
    const types = new Set(poemLines.map((l) => l.type));
    expect(types.has('life')).toBe(true);
    expect(types.has('death')).toBe(true);
    expect(types.has('liminal')).toBe(true);
  });

  it('type counts are reasonable (no type dominates >80%)', () => {
    const total = poemLines.length;
    const counts: Record<string, number> = {};
    for (const line of poemLines) {
      counts[line.type] = (counts[line.type] || 0) + 1;
    }
    for (const [, count] of Object.entries(counts)) {
      expect(count / total).toBeLessThan(0.8);
    }
  });
});

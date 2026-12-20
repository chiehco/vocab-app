import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WordRecord } from '../../db/types';
import { groupWordIds, resolveGroupWords } from './groupScope';
import { wordCatalog } from './groupWords';
import { templateGroup } from './model';

const read = (path: string) => JSON.parse(readFileSync(path, 'utf8'));
const full: WordRecord[] = read('public/data/v1/words.json');
const starter: WordRecord[] = read('public/data/v1/sa-pack.json').words;

// One printed occurrence need not mean one more practice card.
// [unit, vocabulary rows, linked rows, distinct IDs within the unit]
const coverage = [
  [1, 102, 102, 100], [2, 127, 127, 125], [3, 106, 106, 105], [4, 123, 123, 123],
  [5, 134, 134, 134], [6, 117, 115, 112], [7, 118, 118, 115], [8, 121, 121, 120],
  [9, 119, 119, 116], [10, 115, 115, 113], [11, 103, 103, 101], [12, 143, 142, 141],
  [13, 138, 138, 134], [14, 127, 127, 123], [15, 114, 114, 114], [16, 125, 124, 121],
  [17, 46, 44, 44], [18, 47, 47, 46], [19, 46, 46, 46], [20, 46, 46, 46],
  [21, 106, 101, 100], [22, 119, 115, 114], [23, 117, 116, 116], [24, 104, 101, 101],
] as const;

// Explicit exceptions prevent one newly linked row from hiding another lost link.
const pending: Record<number, [string, string][]> = {
  6: [['V084', 'primarily'], ['V086', 'devoted']],
  12: [['V081', 'unusual']],
  16: [['V124', 'accomplished']],
  17: [['reluctance', 'reluctance'], ['frustrating', 'frustrating']],
  21: [['V053', 'extreme sadness'], ['V086', 'wholesaler'], ['V091', 'sugar cane'],
    ['V092', 'sugarcane'], ['V093', 'cane sugar']],
  22: [['V058', 'hard work'], ['V059', 'work hard'], ['V111', 'a high-rise building'], ['V114', 'a fish tank']],
  23: [['V052', 'a magnifying glass']],
  24: [['V072', 'a sweet dream'], ['V073', 'a day care center'], ['V103', 'a pain in the neck']],
};

type Item = {
  learningItemId: string;
  kind: string;
  displayWord: string;
  lexemeRef: string;
  officialWordId: string | null;
  officialSenseId: string | null;
  practiceMode: string;
  cardEligible?: boolean;
};

it.each(coverage)('LV4 U%i resolves its linked vocabulary in print order in both pools', (unit, count, linked, seats) => {
  const lesson: { learningItems: Item[] } = read('src/features/direct/curriculumLV4Unit' + unit + '.json');
  const vocab = lesson.learningItems.filter(item => item.kind === 'vocabulary');
  expect(vocab).toHaveLength(count);
  const unresolved = vocab.filter(item => !item.officialWordId);
  const prefix = 'LI-LV4U' + String(unit).padStart(2, '0') + '-';
  expect(unresolved.map(item => [item.learningItemId, item.displayWord]))
    .toEqual((pending[unit] ?? []).map(([suffix, word]) => [prefix + suffix, word]));
  for (const item of unresolved) {
    expect(item.officialWordId).toBeNull();
    expect(item.officialSenseId).toBeNull();
    if (unit === 17) {
      expect(item.cardEligible).toBe(false);
      expect(item.practiceMode).toBe('target_word_cloze');
    } else {
      expect(item.practiceMode).toBe('read_only');
    }
  }
  const rows = vocab.filter(item => item.officialWordId);
  expect(rows).toHaveLength(linked);
  expect(rows.filter(item => item.lexemeRef !== item.officialWordId)).toEqual([]);
  const ids = [...new Set(rows.map(item => item.officialWordId!))];
  expect(ids).toHaveLength(seats);
  const group = templateGroup(unit, 'LV4');
  expect(groupWordIds(group)).toEqual(ids);
  const cards = resolveGroupWords(group, full);
  expect(cards.map(card => card.wordId)).toEqual(ids);
  expect(resolveGroupWords(group, starter)).toEqual(cards);
});

it('resolves every distinct LV4 practice ID exactly once in each dictionary and the catalog', () => {
  expect(coverage.map(([unit]) => unit)).toEqual(Array.from({ length: 24 }, (_, i) => i + 1));
  const ids = new Set(coverage.flatMap(([unit]) => groupWordIds(templateGroup(unit, 'LV4'))));
  expect(ids.size).toBe(2300);
  for (const pool of [full, starter, wordCatalog]) {
    const found = pool.map(card => card.wordId).filter(id => ids.has(id));
    expect(found).toHaveLength(ids.size);
    expect(new Set(found)).toEqual(ids);
  }
});

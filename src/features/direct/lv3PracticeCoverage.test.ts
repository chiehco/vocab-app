import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WordRecord } from '../../db/types';
import candidates from '../../../docs/issue60/w1/lv3-unlinked-candidates.json';
import { matchImportRows } from './groupImport';
import { groupWordIds, resolveGroupWords } from './groupScope';
import { wordCatalog } from './groupWords';
import { templateGroup, unitItems } from './model';

const read = (path: string) => JSON.parse(readFileSync(path, 'utf8'));
const full: WordRecord[] = read('public/data/v1/words.json');
const starter: WordRecord[] = read('public/data/v1/sa-pack.json').words;

// [unit, printed vocabulary rows, linked rows, distinct practice IDs in this unit]
const coverage = [
  [1, 123, 100, 99], [2, 138, 116, 116], [3, 116, 116, 116], [4, 122, 107, 107],
  [5, 112, 92, 90], [6, 105, 83, 82], [7, 100, 86, 85], [8, 98, 82, 81],
  [9, 108, 83, 83], [10, 132, 96, 94], [11, 137, 114, 113], [12, 119, 97, 96],
  [13, 112, 95, 91], [14, 92, 69, 69], [15, 122, 89, 88], [16, 134, 98, 97],
  [17, 110, 79, 77], [18, 102, 87, 86], [19, 109, 80, 79], [20, 101, 70, 70],
  [21, 87, 63, 63], [22, 112, 89, 88], [23, 141, 105, 104], [24, 115, 79, 79],
] as const;

it.each(coverage)('LV3 U%i preserves textbook order and resolves every linked card in both pools', (unit, total, linked, seats) => {
  const items = unitItems(unit, 'LV3').filter(row => row.kind === 'vocabulary');
  expect(items).toHaveLength(total);
  const rows = items.filter(row => row.officialWordId);
  expect(rows).toHaveLength(linked);
  expect(rows.filter(row => row.lexemeRef !== row.officialWordId)).toEqual([]);
  const ids = [...new Set(rows.map(row => row.officialWordId!))];
  expect(ids).toHaveLength(seats);
  const group = templateGroup(unit, 'LV3');
  expect(groupWordIds(group)).toEqual(ids);
  const cards = resolveGroupWords(group, full);
  expect(cards.map(card => card.wordId)).toEqual(ids);
  expect(resolveGroupWords(group, starter)).toEqual(cards);
});

it('resolves every distinct LV3 practice ID exactly once in each pool and the catalog', () => {
  expect(coverage.map(([unit]) => unit)).toEqual(Array.from({ length: 24 }, (_, i) => i + 1));
  const ids = new Set(coverage.flatMap(([unit]) => groupWordIds(templateGroup(unit, 'LV3'))));
  expect(ids.size).toBe(1957);
  for (const pool of [full, starter, wordCatalog]) {
    const found = pool.map(card => card.wordId).filter(id => ids.has(id));
    expect(found).toHaveLength(ids.size);
    expect(new Set(found)).toEqual(ids);
  }
});

it('separates spelling candidates from actual membership and preserves the two exercise modes', () => {
  // Use the displayed readings, including the U22 cowardice and U23 industrious
  // corrections. Their raw lesson files still carry the original placeholders.
  const gaps = coverage.flatMap(([unit]) => unitItems(unit, 'LV3')
    .filter(row => row.kind === 'vocabulary' && !row.officialWordId)
    .map(row => ({ unit, row })));
  expect(gaps).toHaveLength(572);
  expect(gaps.filter(({ row }) => row.practiceMode === 'target_word_cloze')).toHaveLength(45);
  for (const { unit, row } of gaps) {
    expect(row.practiceMode).toBe(unit <= 2 ? 'target_word_cloze' : 'read_only');
    expect(row.officialWordId).toBeNull();
    expect(groupWordIds({ itemIds: [row.learningItemId] })).toEqual([]);
  }

  // A catalog spelling can match another sense or a shared alias (wizard/witch).
  // Compare both sides for review without assigning a card or elevating its status.
  const input = gaps.map(({ row }, i) => {
    if (!row.displayWord?.trim()) throw new Error('Missing LV3 spelling for ' + row.learningItemId);
    return { row: i + 1, word: row.displayWord, meaning: '' };
  });
  for (const pool of [full, starter]) {
    const results = matchImportRows(input, pool);
    expect(results.filter(r => r.status === 'unlisted')).toHaveLength(540);
    const found = results.flatMap(({ status, candidates: cards }, i) => {
      if (status === 'unlisted') return [];
      expect(status).toBe('matched');
      expect(cards).toHaveLength(1);
      const [card] = cards;
      const { unit, row } = gaps[i];
      return [{
        unit, page: row.sourcePage, item: row.learningItemId, text: row.displayWord,
        pos: row.sensePos, meaning: row.targetMeaningZh, wordId: card.wordId,
        card: card.word, cardPos: card.pos, cardMeaning: card.meaningZh, status: card.status,
      }];
    });
    expect(found).toEqual(candidates);
    expect(found).toHaveLength(32);
    expect(new Set(found.map(row => row.wordId)).size).toBe(29);
  }
});

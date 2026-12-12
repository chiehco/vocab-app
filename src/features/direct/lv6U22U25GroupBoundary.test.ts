import { expect, it } from 'vitest';
import type { WordRecord } from '../../db/types';
import { practiceIds } from '../vocabulary/model';
import { groupWordIds, resolveGroupWords } from './groupScope';
import { wordCatalog } from './groupWords';
import { findUnit, templateGroup, unitItems, validGroup } from './model';

const u22 = 'TEXTBOOK-LV6-U22';
const u25 = 'TEXTBOOK-LV6-U25';
const shared = [
  { wordId: 'W005870', word: 'stationery', itemIds: ['LI-LV6U22-V019', 'LI-LV6U25-V073'] },
  { wordId: 'W005869', word: 'stationary', itemIds: ['LI-LV6U22-V072', 'LI-LV6U25-V014'] },
];

function record(wordId: string): WordRecord {
  const entry = wordCatalog.find(w => w.wordId === wordId);
  if (!entry) throw new Error('Missing catalog ID: ' + wordId);
  return {
    wordId, word: entry.word, wordVariants: entry.variants,
    level: 'LV6', pos: null, posAll: [], meaningZh: null, meaningEn: null,
    usagePattern: null, syllables: null, stressPattern: null, phoneticUs: null,
    familyKey: null, isCore: false, sourceNote: null, status: 'test',
  };
}

it('keeps both units and their distinct textbook identities while deduplicating across units in selection order', () => {
  for (const [first, second] of [[u22, u25], [u25, u22]]) {
    const items = [...unitItems(first), ...unitItems(second)];
    const group = {
      ...templateGroup(first), templateId: null, templateRevision: null,
      itemIds: [...templateGroup(first).itemIds, ...templateGroup(second).itemIds],
      wordIds: shared.map(s => s.wordId),
    };
    const expected = [...new Set(items.flatMap(i => i.officialWordId ? [i.officialWordId] : []))];
    expect(validGroup(group)).toBe(true);
    expect(group.itemIds).toEqual(items.map(i => i.learningItemId));
    expect(new Set(group.itemIds).size).toBe(group.itemIds.length);
    expect(groupWordIds(group)).toEqual(expected);
    // The record array order is intentionally opposite to group order.
    expect(resolveGroupWords(group, expected.map(record).reverse()).map(w => w.wordId)).toEqual(expected);
    // A missing installed record must not change the remaining order.
    expect(resolveGroupWords(group, expected.slice(1).map(record).reverse()).map(w => w.wordId)).toEqual(expected.slice(1));
  }
});

it('keeps stationery and stationary separate while collapsing repeated occurrences of each in general practice', () => {
  const items = [...unitItems(u22), ...unitItems(u25)];
  for (const pair of shared) {
    const cards = items.filter(i => i.officialWordId === pair.wordId);
    expect(cards.map(i => i.learningItemId)).toEqual(pair.itemIds);
    expect(cards.map(i => i.displayWord)).toEqual([pair.word, pair.word]);
  }
  const group = {
    itemIds: shared.flatMap(s => s.itemIds),
    wordIds: shared.map(s => s.wordId).reverse(),
  };
  expect(groupWordIds(group)).toEqual(shared.map(s => s.wordId));
  expect(resolveGroupWords(group, shared.map(s => record(s.wordId)).reverse()).map(w => w.word)).toEqual(['stationery', 'stationary']);
});

it('does not promote the repeated trout cards or unmapped items into textbook questions', () => {
  const items = [...unitItems(u22), ...unitItems(u25)];
  const trout = unitItems(u22).filter(i => i.officialWordId === 'W005942');
  expect(trout.map(i => i.learningItemId)).toEqual(['LI-LV6U22-V037', 'LI-LV6U22-V102']);
  expect(groupWordIds({ itemIds: trout.map(i => i.learningItemId) })).toEqual(['W005942']);
  expect(items.every(i => i.practiceMode === 'read_only')).toBe(true);
  for (const unit of [u22, u25]) {
    expect(findUnit(unit)?.deliveryMode).toBe('text_only');
    expect(findUnit(unit)?.questions).toEqual([]);
  }
  expect(practiceIds(items)).toEqual([]);
  expect(groupWordIds({ itemIds: items.filter(i => !i.officialWordId).map(i => i.learningItemId) })).toEqual([]);
});

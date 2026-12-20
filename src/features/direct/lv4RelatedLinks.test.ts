import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import relatedU02 from '../../../docs/issue60/w1/lv4-u02-related.json';
import relatedU07 from '../../../docs/issue60/w1/lv4-u07-related.json';
import relatedU08 from '../../../docs/issue60/w1/lv4-u08-related.json';
import relatedU09 from '../../../docs/issue60/w1/lv4-u09-related.json';
import relatedU14 from '../../../docs/issue60/w1/lv4-u14-related.json';
import type { WordRecord } from '../../db/types';
import { practiceIds } from '../vocabulary/model';
import { unitsFor } from '../vocabulary/textbookCatalog';
import { groupWordIds } from './groupScope';
import {
  beforeCardsU01Text, beforeEndlessU09Text, beforeRelatedCardsPracticeIds,
  beforeRelatedU02Text, beforeRelatedU07Text, beforeRelatedU08Text, beforeRelatedU09Text,
  beforeRelatedU14Text, beforeRelatedPracticeIds, beforeSharedU21PracticeIds,
} from './lv4Published.testSupport';
import { templateGroup, unitItems } from './model';
import endless from '../../../docs/issue60/w1/lv4-u09-endless.json';

const read = (path: string) => readFileSync(path, 'utf8').replaceAll('\r\n', '\n');
const sha = (text: string) => createHash('sha256').update(text).digest('hex');
const words: WordRecord[] = JSON.parse(read('public/data/v1/words.json'));
const starter: WordRecord[] = JSON.parse(read('public/data/v1/sa-pack.json')).words;
const cases = [
  {
    unit: 2, proof: relatedU02, restore: beforeRelatedU02Text, priorCount: 106, unlinked: 18,
    entries: [
      ['LI-LV4U02-V093', 17, 'ensure', 'insure', 'vt.', '投保', 'W006154', 79],
    ],
  },
  {
    unit: 7, proof: relatedU07, restore: beforeRelatedU07Text, priorCount: 97, unlinked: 16,
    entries: [
      ['LI-LV4U07-V053', 67, 'content', 'satisfied', 'adj.', '滿足的', 'W006247', 51],
      ['LI-LV4U07-V056', 68, 'content', 'dissatisfied', 'adj.', '不滿意的', 'W006249', 53],
    ],
  },
  {
    unit: 8, proof: relatedU08, restore: beforeRelatedU08Text, priorCount: 102, unlinked: 18,
    entries: [
      ['LI-LV4U08-V092', 85, 'definitely', 'absolutely', 'adv.', '絕對地', 'W006278', 81],
    ],
  },
  {
    unit: 9, proof: relatedU09, restore: beforeRelatedU09Text, priorCount: 95, unlinked: 21,
    entries: [
      ['LI-LV4U09-V049', 91, 'continuous', 'endless', 'adj.', '不停的', 'W006290', 48],
    ],
  },
  {
    unit: 14, proof: relatedU14, restore: beforeRelatedU14Text, priorCount: 97, unlinked: 27,
    entries: [
      ['LI-LV4U14-V061', 150, 'exaggerate', 'brag', 'vi.', '吹牛', 'W006436', 53],
    ],
  },
] as const;

it('preserves the two printed readings of endless while sharing a single card', () => {
  const { related } = JSON.parse(read('scripts/sources/LV4Unit9.json'));
  expect(related.filter((r: { word: string }) => r.word === 'endless')).toMatchObject([
    { sourcePage: 91, parentWord: 'continuous', chapterMeaningsZh: '不停的', officialWordId: null },
    { sourcePage: 97, parentWord: 'permanent', chapterMeaningsZh: '無盡的', officialWordId: null },
  ]);
  const path = 'src/features/direct/curriculumLV4Unit9.json';
  expect(sha(read('scripts/sources/LV4Unit9.json'))).toBe(endless.sourceLfSha256);
  expect(sha(read('scripts/sources/LV4Unit15.json'))).toBe(endless.u15LfSha256);
  const raw = read(path);
  const previous = beforeEndlessU09Text(path, raw);
  expect(sha(raw)).toBe(endless.files[path].afterHash);
  expect(sha(previous)).toBe(endless.files[path].beforeHash);
  expect(() => beforeEndlessU09Text(path, raw + ' ')).toThrow('complete file drift');
  const original = JSON.parse(previous);
  const occurrences = original.learningItems.filter((r: { displayWord: string }) => r.displayWord === 'endless');
  expect(occurrences).toMatchObject([
    { learningItemId: 'LI-LV4U09-V049', sourcePage: 91, lexemeRef: 'W006290', officialWordId: 'W006290' },
    { learningItemId: 'LI-LV4U09-V091', sourcePage: 97, lexemeRef: 'endless', officialWordId: null },
  ]);
  const id = 'W006290';
  Object.assign(occurrences[1], { lexemeRef: id, officialWordId: id });
  expect(JSON.parse(raw)).toEqual(original);
  expect(unitItems(9, 'LV4').filter(r => r.displayWord === 'endless')).toEqual(occurrences);
  expect(occurrences.map((r: { chapterMeaningsZh: string }) => r.chapterMeaningsZh)).toEqual(['不停的', '無盡的']);
  for (const item of occurrences) {
    expect(item).toMatchObject({ sensePos: 'adj.', officialSenseId: null, practiceMode: 'read_only', review: 'source_checked_text_only' });
  }
  const ids = groupWordIds(templateGroup(9, 'LV4'));
  expect(ids).toHaveLength(116);
  expect(ids.filter(value => value === id)).toHaveLength(1);
  expect(ids[48]).toBe(id);
  expect(ids).toEqual(endless.practiceProjection.beforeWordIds);
  expect(ids).toEqual(endless.practiceProjection.afterWordIds);
});

for (const { unit, proof, restore, priorCount, unlinked, entries } of cases) {
  const path = `src/features/direct/curriculumLV4Unit${unit}.json`;
  const current = beforeCardsU01Text(path, read(path));
  const source = read(`scripts/sources/LV4Unit${unit}.json`);
  const items: ReturnType<typeof unitItems> = JSON.parse(current).learningItems;

  it(`LV4 U${unit} links only the traced related entries to existing draft cards`, () => {
    expect(sha(source)).toBe(proof.sourceLfSha256);
    expect(Object.keys(proof.files)).toEqual([path]);
    expect(proof.links).toEqual(entries.map(([learningItemId, sourcePage, , word, , , wordId]) =>
      ({ learningItemId, sourcePage, word, wordId })));
    const { related } = JSON.parse(source);
    const expected = JSON.parse(restore(path, current));
    for (const [learningItemId, sourcePage, parentWord, word, pos, meaningZh, wordId] of entries) {
      expect(related.filter((r: { word: string; sourcePage: number }) =>
        r.word === word && r.sourcePage === sourcePage)).toMatchObject([{
        word, sourcePage, parentWord, sourcePos: pos, chapterMeaningsZh: meaningZh, officialWordId: null,
      }]);
      for (const list of [words, starter]) {
        const cards = list.filter(w => w.word === word || w.wordId === wordId);
        expect(cards).toMatchObject([{ wordId, word, pos, meaningZh, level: 'LV4', status: 'draft',
          sourceNote: expect.stringContaining(learningItemId) }]);
      }
      const rows = expected.learningItems.filter((r: { learningItemId: string }) => r.learningItemId === learningItemId);
      expect(rows).toMatchObject([{
        displayWord: word, sourcePage, sensePos: pos, targetMeaningZh: meaningZh, chapterMeaningsZh: meaningZh,
        sourceRole: 'related', officialWordId: null, lexemeRef: word, officialSenseId: null,
        practiceMode: 'read_only', review: 'source_checked_text_only',
      }]);
      Object.assign(rows[0], { lexemeRef: wordId, officialWordId: wordId });
    }
    expect(JSON.parse(current)).toEqual(expected);
    expect(items.filter(r => r.sourceRole === 'related' && !r.officialWordId)).toHaveLength(unlinked);
    expect(practiceIds(items)).toEqual([]);
  });

  it(`LV4 U${unit} retains all prior members in order and rejects unrecorded changes`, () => {
    const latest = groupWordIds(templateGroup(unit, 'LV4'));
    const group = beforeRelatedCardsPracticeIds(unit, latest);
    const { beforeWordIds, afterWordIds } = proof.practiceProjection;
    expect(beforeWordIds).toHaveLength(priorCount);
    const expected = [...beforeWordIds];
    for (const [, , , , , , id, index] of entries) {
      expected.splice(index, 0, id);
      // Dropping the only new ID restores the authenticated prior checkpoint.
      const without = group.filter(x => x !== id);
      if (entries.length === 1) expect(beforeRelatedPracticeIds(unit, without)).toEqual(beforeWordIds);
      else expect(() => beforeSharedU21PracticeIds(unit, without)).toThrow('unrecorded');
      expect(() => beforeSharedU21PracticeIds(unit, [...group, id])).toThrow('unrecorded');
    }
    expect(group).toEqual(expected);
    expect(() => beforeSharedU21PracticeIds(unit, group.slice(1))).toThrow('unrecorded');
    expect(group).toEqual(afterWordIds);
    expect(new Set(group).size).toBe(group.length);
    expect(unitsFor({ track: '7000', publisher: 'ivy', volume: 'LV4' }).find(u => u.unit === unit)!.wordIds).toEqual(latest);
    expect(beforeRelatedPracticeIds(unit, group)).toEqual(beforeWordIds);
    expect(beforeSharedU21PracticeIds(unit, group)).toEqual(beforeSharedU21PracticeIds(unit, beforeWordIds));
    const swapped = [...group];
    [swapped[0], swapped[1]] = [swapped[1], swapped[0]];
    expect(() => beforeRelatedPracticeIds(unit, swapped)).toThrow('unrecorded');
    expect(() => beforeSharedU21PracticeIds(unit, swapped)).toThrow('unrecorded');
    expect(() => restore(path, current + ' ')).toThrow('drift');
  });
}

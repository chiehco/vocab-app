import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import proof from '../../../docs/issue60/w1/lv4-u05-headwords.json';
import type { WordRecord } from '../../db/types';
import { practiceIds } from '../vocabulary/model';
import { unitsFor } from '../vocabulary/textbookCatalog';
import { groupWordIds } from './groupScope';
import { matchImportRows, selectedImportIds } from './groupImport';
import { beforeHeadwordsU05Text, beforeIsolatedU08Text, beforeRelatedCardsPracticeIds, beforeSharedU21PracticeIds } from './lv4Published.testSupport';
import { templateGroup, unitItems } from './model';

const text = (path: string) => beforeIsolatedU08Text(path, readFileSync(path, 'utf8').replaceAll('\r\n', '\n'));
const sha = (value: string) => createHash('sha256').update(value).digest('hex');
const full = 'public/data/v1/words.json';
const starter = 'public/data/v1/sa-pack.json';
const words: WordRecord[] = JSON.parse(text(full));
const pack = JSON.parse(text(starter));
// Source order differs from dictionary ID order because eventually already belongs to LV3.
const entries = [
  ['W006196', 'consequently', 'adv.', '因此；所以', 'LI-LV4U05-V011', 45],
  ['W006197', 'convinced', 'adj.', '確信的', 'LI-LV4U05-V013', 45],
  ['W006099', 'eventually', 'adv.', '終究；到頭來', 'LI-LV4U05-V022', 47],
  ['W006198', 'inadequate', 'adj.', '不適當的', 'LI-LV4U05-V027', 48],
  ['W006199', 'inappropriate', 'adj.', '不適當的；不妥當的', 'LI-LV4U05-V032', 50],
] as const;
const ids: string[] = entries.map(([id]) => id);

it('keeps the five unnumbered U05 headwords in source order and read-only', () => {
  expect(sha(text('scripts/sources/LV4Unit5.json'))).toBe(proof.sourceLfSha256);
  const rows = unitItems(5, 'LV4').filter(r => ids.includes(r.officialWordId ?? ''));
  expect(rows).toMatchObject(entries.map(([wordId, displayWord, sensePos, targetMeaningZh, learningItemId, sourcePage]) => ({
    learningItemId, displayWord, sourcePage, sensePos, targetMeaningZh, officialWordId: wordId, lexemeRef: wordId,
    sourceRole: 'unnumbered_headword', officialSenseId: null, practiceMode: 'read_only', review: 'source_checked_text_only',
  })));
  expect(practiceIds(rows)).toEqual([]);
  expect(proof.links).toEqual(rows.map(r => ({
    learningItemId: r.learningItemId, sourcePage: r.sourcePage, word: r.displayWord, wordId: r.officialWordId,
  })));
});

it('preserves the LV3 dictionary gloss and leaves the LV3 textbook mapping untouched', () => {
  expect(sha(text('scripts/sources/LV3Unit3.json'))).toBe(proof.lv3OriginLfSha256);
  const origin = unitItems(3, 'LV3').find(r => r.displayWord === 'eventually');
  expect(origin).toMatchObject({ sourcePage: 27, targetMeaningZh: '最後', sensePos: 'adv.' });
  expect(Object.keys(proof.files)).not.toContain('src/features/direct/curriculumLV3Unit3.json');
  for (const list of [words, pack.words] as WordRecord[][]) {
    expect(list.filter(w => w.word === 'eventually' || w.wordId === ids[2])).toMatchObject([{
      wordId: ids[2], word: 'eventually', meaningZh: '最後', pos: 'adv.', level: 'LV3', status: 'reviewed',
    }]);
  }
});

it('inserts all five cards without dropping, moving or duplicating prior members', () => {
  const latest = groupWordIds(templateGroup(5, 'LV4'));
  const group = beforeRelatedCardsPracticeIds(5, latest);
  const { beforeWordIds: prior, afterWordIds } = proof.practiceProjection;
  expect(prior).toHaveLength(102);
  const expected = [...prior];
  [10, 12, 21, 26, 31].forEach((index, i) => expected.splice(index, 0, ids[i]));
  expect(group).toEqual(expected);
  expect(group).toEqual(afterWordIds);
  expect(unitsFor({ track: '7000', publisher: 'ivy', volume: 'LV4' }).find(u => u.unit === 5)!.wordIds).toEqual(latest);
  expect(beforeSharedU21PracticeIds(5, group)).toEqual(prior);
  for (const id of ids) expect(() => beforeSharedU21PracticeIds(5, group.filter(x => x !== id))).toThrow('unrecorded');
  expect(() => beforeSharedU21PracticeIds(5, [...group, ids[2]])).toThrow('unrecorded');
});

it('imports the five spellings independently and retains each LV4 draft exactly once', () => {
  const input = entries.map(([, word], i) => ({ word, meaning: '', row: i + 2 }));
  const prior = JSON.parse(beforeHeadwordsU05Text(starter, text(starter)));
  expect(matchImportRows(input, prior.words).map(m => m.status)).toEqual(ids.map(() => 'pending'));
  for (const list of [words, pack.words] as WordRecord[][]) {
    expect(selectedImportIds(matchImportRows(input, list), {})).toEqual({ ids, duplicates: 0 });
    for (const [wordId, word, pos, meaningZh] of entries) {
      if (wordId === 'W006099') continue;
      expect(list.filter(w => w.wordId === wordId || w.wordVariants?.includes(word)))
        .toMatchObject([{ wordId, word, pos, meaningZh, level: 'LV4', status: 'draft' }]);
    }
  }
});

it('authenticates all five payloads and restores the prior release', () => {
  for (const [path, spec] of Object.entries(proof.files)) {
    const current = text(path);
    expect(sha(current), path).toBe(spec.afterHash);
    expect(sha(beforeHeadwordsU05Text(path, current)), path).toBe(spec.beforeHash);
    expect(() => beforeHeadwordsU05Text(path, current + ' ')).toThrow('drift');
  }
});

it('matches full and starter metadata to their current records', () => {
  const meta = JSON.parse(text('public/data/v1/meta.json'));
  const digest = createHash('sha256');
  for (const name of ['words', 'senses', 'examples', 'relations', 'morphemes', 'notes', 'exam_priority', 'hooks', 'media']) {
    digest.update(text('public/data/v1/' + name + '.json'));
  }
  expect(words).toHaveLength(6139);
  expect(meta.counts.words).toBe(words.length);
  expect(meta.wordsHash).toBe(sha(text(full)));
  expect(meta.contentHash).toBe(digest.digest('hex'));
  const { meta: compact, ...datasets } = pack;
  expect(pack.words).toHaveLength(5849);
  expect(compact.counts.words).toBe(pack.words.length);
  expect(compact.wordsHash).toBe('sa:' + sha(JSON.stringify(pack.words)));
  expect(compact.contentHash).toBe('sa:' + sha(JSON.stringify({ sourceHash: meta.contentHash, datasets })));
});

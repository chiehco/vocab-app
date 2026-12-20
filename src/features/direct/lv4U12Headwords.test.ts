import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import proof from '../../../docs/issue60/w1/lv4-u12-headwords.json';
import type { WordRecord } from '../../db/types';
import { practiceIds } from '../vocabulary/model';
import { unitsFor } from '../vocabulary/textbookCatalog';
import { groupWordIds } from './groupScope';
import { matchImportRows, selectedImportIds } from './groupImport';
import { beforeHeadwordsU12Text, beforeHeadwordsU13Text, beforeRelatedCardsPracticeIds, beforeSharedU21PracticeIds } from './lv4Published.testSupport';
import { templateGroup, unitItems } from './model';

const text = (path: string) => beforeHeadwordsU13Text(path, readFileSync(path, 'utf8').replaceAll('\r\n', '\n'));
const sha = (value: string) => createHash('sha256').update(value).digest('hex');
const full = 'public/data/v1/words.json';
const starter = 'public/data/v1/sa-pack.json';
const words: WordRecord[] = JSON.parse(text(full));
const pack = JSON.parse(text(starter));
const entries = [
  ['W006278', 'absolutely', 'adv.', '絕對地；完全地', 'LI-LV4U12-V018', 127],
  ['W006366', 'ungrateful', 'adj.', '不知感激的', 'LI-LV4U12-V029', 130],
] as const;
const ids: string[] = entries.map(([id]) => id);

it('keeps the unnumbered U12 headwords in source order and read-only', () => {
  expect(sha(text('scripts/sources/LV4Unit12.json'))).toBe(proof.sourceLfSha256);
  const rows = unitItems(12, 'LV4').filter(r => ids.includes(r.officialWordId ?? ''));
  expect(rows).toMatchObject(entries.map(([wordId, displayWord, sensePos, targetMeaningZh, learningItemId, sourcePage]) => ({
    learningItemId, displayWord, sourcePage, sensePos, targetMeaningZh, officialWordId: wordId, lexemeRef: wordId,
    sourceRole: 'unnumbered_headword', officialSenseId: null, practiceMode: 'read_only', review: 'source_checked_text_only',
  })));
  expect(practiceIds(rows)).toEqual([]);
  expect(proof.links).toEqual(rows.map(r => ({
    learningItemId: r.learningItemId, sourcePage: r.sourcePage, word: r.displayWord, wordId: r.officialWordId,
  })));
});

it('preserves the U08 dictionary source and the distinct U12 gloss', () => {
  expect(sha(text('scripts/sources/LV4Unit8.json'))).toBe(proof.originU08LfSha256);
  const prior = JSON.parse(text('src/features/direct/curriculumLV4Unit8.json'));
  const origin = prior.learningItems.find((r: { learningItemId: string }) => r.learningItemId === 'LI-LV4U08-V092');
  expect(origin).toMatchObject({
    displayWord: 'absolutely', sourcePage: 85, sensePos: 'adv.', targetMeaningZh: '絕對地', officialWordId: null,
  });
  expect(Object.keys(proof.files)).not.toContain('src/features/direct/curriculumLV4Unit8.json');
  expect(unitItems(8, 'LV4').find(r => r.learningItemId === 'LI-LV4U08-V092')).toEqual({
    ...origin, lexemeRef: 'W006278', officialWordId: 'W006278',
  });
});

it('inserts all new cards without dropping, moving or duplicating prior members', () => {
  const latest = groupWordIds(templateGroup(12, 'LV4'));
  const group = beforeRelatedCardsPracticeIds(12, latest);
  const { beforeWordIds: prior, afterWordIds } = proof.practiceProjection;
  expect(prior).toHaveLength(113);
  const expected = [...prior];
  [16, 27].forEach((index, i) => expected.splice(index, 0, ids[i]));
  expect(group).toEqual(expected);
  expect(group).toEqual(afterWordIds);
  expect(unitsFor({ track: '7000', publisher: 'ivy', volume: 'LV4' }).find(u => u.unit === 12)!.wordIds).toEqual(latest);
  expect(beforeSharedU21PracticeIds(12, group)).toEqual(prior);
  for (const id of ids) expect(() => beforeSharedU21PracticeIds(12, group.filter(x => x !== id))).toThrow('unrecorded');
  expect(() => beforeSharedU21PracticeIds(12, [...group, ids[0]])).toThrow('unrecorded');
});

it('imports the new spellings independently and retains each LV4 draft exactly once', () => {
  const input = entries.map(([, word], i) => ({ word, meaning: '', row: i + 2 }));
  const prior = JSON.parse(beforeHeadwordsU12Text(starter, text(starter)));
  expect(matchImportRows(input, prior.words).map(m => m.status)).toEqual(ids.map(() => 'pending'));
  for (const list of [words, pack.words] as WordRecord[][]) {
    expect(selectedImportIds(matchImportRows(input, list), {})).toEqual({ ids, duplicates: 0 });
    for (const [wordId, word, pos, meaningZh] of entries) {
      if (word === 'absolutely') {
        expect(list.filter(w => w.wordId === wordId || w.wordVariants?.includes(word)))
          .toMatchObject([{ wordId, word, pos: 'adv.', meaningZh: '絕對地', level: 'LV4', status: 'draft' }]);
        continue;
      }
      expect(list.filter(w => w.wordId === wordId || w.wordVariants?.includes(word)))
        .toMatchObject([{ wordId, word, pos, meaningZh, level: 'LV4', status: 'draft' }]);
    }
  }
});

it('authenticates all five payloads and restores the prior release', () => {
  for (const [path, spec] of Object.entries(proof.files)) {
    const current = text(path);
    expect(sha(current), path).toBe(spec.afterHash);
    expect(sha(beforeHeadwordsU12Text(path, current)), path).toBe(spec.beforeHash);
    expect(() => beforeHeadwordsU12Text(path, current + ' ')).toThrow('drift');
  }
});

it('matches full and starter metadata to their current records', () => {
  const meta = JSON.parse(text('public/data/v1/meta.json'));
  const digest = createHash('sha256');
  for (const name of ['words', 'senses', 'examples', 'relations', 'morphemes', 'notes', 'exam_priority', 'hooks', 'media']) {
    digest.update(text('public/data/v1/' + name + '.json'));
  }
  expect(words).toHaveLength(6157);
  expect(meta.counts.words).toBe(words.length);
  expect(meta.wordsHash).toBe(sha(text(full)));
  expect(meta.contentHash).toBe(digest.digest('hex'));
  const { meta: compact, ...datasets } = pack;
  expect(pack.words).toHaveLength(5868);
  expect(compact.counts.words).toBe(pack.words.length);
  expect(compact.wordsHash).toBe('sa:' + sha(JSON.stringify(pack.words)));
  expect(compact.contentHash).toBe('sa:' + sha(JSON.stringify({ sourceHash: meta.contentHash, datasets })));
});

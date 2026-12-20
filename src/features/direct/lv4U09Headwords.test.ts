import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import proof from '../../../docs/issue60/w1/lv4-u09-headwords.json';
import type { WordRecord } from '../../db/types';
import { practiceIds } from '../vocabulary/model';
import { unitsFor } from '../vocabulary/textbookCatalog';
import { groupWordIds } from './groupScope';
import { matchImportRows, selectedImportIds } from './groupImport';
import { beforeHeadwordsU09Text, beforeHeadwordsU10Text, beforeRelatedCardsPracticeIds, beforeRelatedPracticeIds, beforeSharedU21PracticeIds } from './lv4Published.testSupport';
import { templateGroup, unitItems } from './model';

const text = (path: string) => beforeHeadwordsU10Text(path, readFileSync(path, 'utf8').replaceAll('\r\n', '\n'));
const sha = (value: string) => createHash('sha256').update(value).digest('hex');
const full = 'public/data/v1/words.json';
const starter = 'public/data/v1/sa-pack.json';
const words: WordRecord[] = JSON.parse(text(full));
const pack = JSON.parse(text(starter));
const entries = [
  ['W006285', 'continuously', 'adv.', '持續不斷地', 'LI-LV4U09-V002', 91],
  ['W006287', 'dissatisfaction', 'n.', '不滿；不平', 'LI-LV4U09-V023', 96],
  ['W003581', 'laboratory', 'n.', '實驗室', 'LI-LV4U09-V037', 99],
  ['W006288', 'annoyed', 'adj.', '感到惱怒的', 'LI-LV4U09-V042', 100],
  ['W006289', 'annoying', 'adj.', '討厭的；煩人的', 'LI-LV4U09-V043', 100],
] as const;
const ids: string[] = entries.map(([id]) => id);

it('keeps the five U09 headwords in source order and read-only', () => {
  expect(sha(text('scripts/sources/LV4Unit9.json'))).toBe(proof.sourceLfSha256);
  const rows = unitItems(9, 'LV4').filter(r => ids.includes(r.officialWordId ?? ''));
  expect(rows).toMatchObject(entries.map(([wordId, displayWord, sensePos, targetMeaningZh, learningItemId, sourcePage]) => ({
    learningItemId, displayWord, sourcePage, sensePos, targetMeaningZh, officialWordId: wordId, lexemeRef: wordId,
    sourceRole: wordId === 'W003581' ? 'main' : 'unnumbered_headword', officialSenseId: null, practiceMode: 'read_only', review: 'source_checked_text_only',
  })));
  expect(practiceIds(rows)).toEqual([]);
  expect(proof.links).toEqual(rows.map(r => ({
    learningItemId: r.learningItemId, sourcePage: r.sourcePage, word: r.displayWord, wordId: r.officialWordId,
  })));
});

it('reuses the existing laboratory/lab record and its exact supporting rows', () => {
  const prior: WordRecord[] = JSON.parse(beforeHeadwordsU09Text(full, text(full)));
  const record = prior.find(w => w.wordId === 'W003581');
  expect(record).toMatchObject({ word: 'laboratory/lab', wordVariants: ['laboratory', 'lab'], status: 'reviewed' });
  for (const list of [words, pack.words] as WordRecord[][]) {
    expect(list.filter(w => w.wordId === 'W003581' || w.wordVariants?.some(v => ['laboratory', 'lab'].includes(v)))).toEqual([record]);
  }
  for (const [table, file, key, related] of [
    ['examples', 'examples', 'exampleId', ['EX7b269d6b', 'EXc0b2509d']],
    ['morphemes', 'morphemes', 'rowId', ['MXd236f8b5', 'MXfa3316c3']],
    ['examPriorities', 'exam_priority', 'wordId', ['W003581']],
  ] as const) {
    const forLab = (r: { word: string }) => r.word === 'laboratory/lab';
    const rows = JSON.parse(text('public/data/v1/' + file + '.json')).filter(forLab);
    expect(rows.map((r: Record<string, string>) => r[key])).toEqual(related);
    expect(pack[table].filter(forLab)).toEqual(rows);
  }
});

it('inserts all five cards without dropping, moving or duplicating prior members', () => {
  const current = groupWordIds(templateGroup(9, 'LV4'));
  const group = beforeRelatedPracticeIds(9, beforeRelatedCardsPracticeIds(9, current));
  const { beforeWordIds: prior, afterWordIds } = proof.practiceProjection;
  expect(prior).toHaveLength(90);
  const expected = [...prior];
  [1, 22, 36, 41, 42].forEach((index, i) => expected.splice(index, 0, ids[i]));
  expect(group).toEqual(expected);
  expect(group).toEqual(afterWordIds);
  expect(unitsFor({ track: '7000', publisher: 'ivy', volume: 'LV4' }).find(u => u.unit === 9)!.wordIds).toEqual(current);
  expect(beforeSharedU21PracticeIds(9, current)).toEqual(proof.practiceProjection.beforeWordIds);
  expect(beforeSharedU21PracticeIds(9, proof.practiceProjection.beforeWordIds)).toEqual(proof.practiceProjection.beforeWordIds);
  expect(beforeSharedU21PracticeIds(9, group)).toEqual(prior);
  for (const id of ids) expect(() => beforeSharedU21PracticeIds(9, group.filter(x => x !== id))).toThrow('unrecorded');
  expect(() => beforeSharedU21PracticeIds(9, [...group, ids[2]])).toThrow('unrecorded');
});

it('imports the five spellings independently and retains each LV4 draft exactly once', () => {
  const input = entries.map(([, word], i) => ({ word, meaning: '', row: i + 2 }));
  const prior = JSON.parse(beforeHeadwordsU09Text(starter, text(starter)));
  expect(matchImportRows(input, prior.words).map(m => m.status)).toEqual(ids.map(() => 'pending'));
  for (const list of [words, pack.words] as WordRecord[][]) {
    expect(selectedImportIds(matchImportRows(input, list), {})).toEqual({ ids, duplicates: 0 });
    const withAlias = [...input, { word: 'lab', meaning: '', row: 7 }];
    expect(selectedImportIds(matchImportRows(withAlias, list), {})).toEqual({ ids, duplicates: 1 });
    for (const [wordId, word, pos, meaningZh] of entries) {
      if (wordId === 'W003581') continue;
      expect(list.filter(w => w.wordId === wordId || w.wordVariants?.includes(word)))
        .toMatchObject([{ wordId, word, pos, meaningZh, level: 'LV4', status: 'draft' }]);
    }
  }
});

it('authenticates all five payloads and restores the prior release', () => {
  for (const [path, spec] of Object.entries(proof.files)) {
    const current = text(path);
    expect(sha(current), path).toBe(spec.afterHash);
    expect(sha(beforeHeadwordsU09Text(path, current)), path).toBe(spec.beforeHash);
    expect(() => beforeHeadwordsU09Text(path, current + ' ')).toThrow('drift');
  }
});

it('matches full and starter metadata to their current records', () => {
  const meta = JSON.parse(text('public/data/v1/meta.json'));
  const digest = createHash('sha256');
  for (const name of ['words', 'senses', 'examples', 'relations', 'morphemes', 'notes', 'exam_priority', 'hooks', 'media']) {
    digest.update(text('public/data/v1/' + name + '.json'));
  }
  expect(words).toHaveLength(6144);
  expect(meta.counts.words).toBe(words.length);
  expect(meta.wordsHash).toBe(sha(text(full)));
  expect(meta.contentHash).toBe(digest.digest('hex'));
  const { meta: compact, ...datasets } = pack;
  expect(pack.words).toHaveLength(5855);
  expect(compact.counts.words).toBe(pack.words.length);
  expect(compact.wordsHash).toBe('sa:' + sha(JSON.stringify(pack.words)));
  expect(compact.contentHash).toBe('sa:' + sha(JSON.stringify({ sourceHash: meta.contentHash, datasets })));
});

import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import proof from '../../../docs/issue60/w1/lv4-u10-headwords.json';
import type { WordRecord } from '../../db/types';
import { practiceIds } from '../vocabulary/model';
import { unitsFor } from '../vocabulary/textbookCatalog';
import { groupWordIds } from './groupScope';
import { matchImportRows, selectedImportIds } from './groupImport';
import { beforeHeadwordsU10Text, beforeHeadwordsU11Text, beforeRelatedCardsPracticeIds, beforeSharedU21PracticeIds } from './lv4Published.testSupport';
import { templateGroup, unitItems } from './model';

const text = (path: string) => beforeHeadwordsU11Text(path, readFileSync(path, 'utf8').replaceAll('\r\n', '\n'));
const sha = (value: string) => createHash('sha256').update(value).digest('hex');
const full = 'public/data/v1/words.json';
const starter = 'public/data/v1/sa-pack.json';
const words: WordRecord[] = JSON.parse(text(full));
const pack = JSON.parse(text(starter));
const entries = [
  ['W006313', 'dignify', 'vt.', '使有尊嚴', 'LI-LV4U10-V005', 101],
  ['W006314', 'disturbing', 'adj.', '令人不安的', 'LI-LV4U10-V013', 103],
  ['W006316', 'complicated', 'adj.', '複雜的', 'LI-LV4U10-V027', 106],
  ['W006317', 'dependence', 'n.', '依賴（與介詞 on 並用）', 'LI-LV4U10-V030', 107],
  ['W006318', 'dependable', 'adj.', '可靠的；穩定的', 'LI-LV4U10-V031', 107],
  ['W006319', 'illogical', 'adj.', '不合邏輯的', 'LI-LV4U10-V035', 108],
] as const;
const ids: string[] = entries.map(([id]) => id);

it('keeps the unnumbered U10 headwords in source order and read-only', () => {
  expect(sha(text('scripts/sources/LV4Unit10.json'))).toBe(proof.sourceLfSha256);
  const rows = unitItems(10, 'LV4').filter(r => ids.includes(r.officialWordId ?? ''));
  expect(rows).toMatchObject(entries.map(([wordId, displayWord, sensePos, targetMeaningZh, learningItemId, sourcePage]) => ({
    learningItemId, displayWord, sourcePage, sensePos, targetMeaningZh, officialWordId: wordId, lexemeRef: wordId,
    sourceRole: 'unnumbered_headword', officialSenseId: null, practiceMode: 'read_only', review: 'source_checked_text_only',
  })));
  expect(practiceIds(rows)).toEqual([]);
  expect(proof.links).toEqual(rows.map(r => ({
    learningItemId: r.learningItemId, sourcePage: r.sourcePage, word: r.displayWord, wordId: r.officialWordId,
  })));
});

it('inserts all new cards without dropping, moving or duplicating prior members', () => {
  const latest = groupWordIds(templateGroup(10, 'LV4'));
  const group = beforeRelatedCardsPracticeIds(10, latest);
  const { beforeWordIds: prior, afterWordIds } = proof.practiceProjection;
  expect(prior).toHaveLength(86);
  const expected = [...prior];
  [4, 12, 26, 29, 30, 34].forEach((index, i) => expected.splice(index, 0, ids[i]));
  expect(group).toEqual(expected);
  expect(group).toEqual(afterWordIds);
  expect(unitsFor({ track: '7000', publisher: 'ivy', volume: 'LV4' }).find(u => u.unit === 10)!.wordIds).toEqual(latest);
  expect(beforeSharedU21PracticeIds(10, group)).toEqual(prior);
  for (const id of ids) expect(() => beforeSharedU21PracticeIds(10, group.filter(x => x !== id))).toThrow('unrecorded');
  expect(() => beforeSharedU21PracticeIds(10, [...group, ids[2]])).toThrow('unrecorded');
});

it('imports the new spellings independently and retains each LV4 draft exactly once', () => {
  const input = entries.map(([, word], i) => ({ word, meaning: '', row: i + 2 }));
  const prior = JSON.parse(beforeHeadwordsU10Text(starter, text(starter)));
  expect(matchImportRows(input, prior.words).map(m => m.status)).toEqual(ids.map(() => 'pending'));
  for (const list of [words, pack.words] as WordRecord[][]) {
    expect(selectedImportIds(matchImportRows(input, list), {})).toEqual({ ids, duplicates: 0 });
    for (const [wordId, word, pos, meaningZh] of entries) {
      expect(list.filter(w => w.wordId === wordId || w.wordVariants?.includes(word)))
        .toMatchObject([{ wordId, word, pos, meaningZh, level: 'LV4', status: 'draft' }]);
    }
  }
});

it('authenticates all five payloads and restores the prior release', () => {
  for (const [path, spec] of Object.entries(proof.files)) {
    const current = text(path);
    expect(sha(current), path).toBe(spec.afterHash);
    expect(sha(beforeHeadwordsU10Text(path, current)), path).toBe(spec.beforeHash);
    expect(() => beforeHeadwordsU10Text(path, current + ' ')).toThrow('drift');
  }
});

it('matches full and starter metadata to their current records', () => {
  const meta = JSON.parse(text('public/data/v1/meta.json'));
  const digest = createHash('sha256');
  for (const name of ['words', 'senses', 'examples', 'relations', 'morphemes', 'notes', 'exam_priority', 'hooks', 'media']) {
    digest.update(text('public/data/v1/' + name + '.json'));
  }
  expect(words).toHaveLength(6150);
  expect(meta.counts.words).toBe(words.length);
  expect(meta.wordsHash).toBe(sha(text(full)));
  expect(meta.contentHash).toBe(digest.digest('hex'));
  const { meta: compact, ...datasets } = pack;
  expect(pack.words).toHaveLength(5861);
  expect(compact.counts.words).toBe(pack.words.length);
  expect(compact.wordsHash).toBe('sa:' + sha(JSON.stringify(pack.words)));
  expect(compact.contentHash).toBe('sa:' + sha(JSON.stringify({ sourceHash: meta.contentHash, datasets })));
});

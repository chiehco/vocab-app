import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import proof from '../../../docs/issue60/w1/lv4-u08-isolated.json';
import type { WordRecord } from '../../db/types';
import { practiceIds } from '../vocabulary/model';
import { unitsFor } from '../vocabulary/textbookCatalog';
import { groupWordIds } from './groupScope';
import { matchImportRows, selectedImportIds } from './groupImport';
import { beforeIsolatedU08Text, beforeHeadwordsU09Text, beforeRelatedCardsPracticeIds, beforeRelatedPracticeIds, beforeSharedU21PracticeIds } from './lv4Published.testSupport';
import { templateGroup, unitItems } from './model';

const text = (path: string) => beforeHeadwordsU09Text(path, readFileSync(path, 'utf8').replaceAll('\r\n', '\n'));
const sha = (value: string) => createHash('sha256').update(value).digest('hex');
const full = 'public/data/v1/words.json';
const starter = 'public/data/v1/sa-pack.json';
const words: WordRecord[] = JSON.parse(text(full));
const pack = JSON.parse(text(starter));
const wordId = 'W006266';

it('links only the unnumbered U08 adjective isolated and keeps it read-only', () => {
  expect(sha(text('scripts/sources/LV4Unit8.json'))).toBe(proof.sourceLfSha256);
  const rows = unitItems(8, 'LV4').filter(row => row.officialWordId === wordId);
  expect(rows).toMatchObject([{
    learningItemId: 'LI-LV4U08-V039', sourcePage: 89, displayWord: 'isolated', lexemeRef: wordId,
    sensePos: 'adj.', targetMeaningZh: '隔絕的；孤立的', sourceRole: 'unnumbered_headword', officialSenseId: null,
    practiceMode: 'read_only', review: 'source_checked_text_only',
  }]);
  expect(practiceIds(rows)).toEqual([]);
  expect(proof.links).toEqual([{ learningItemId: rows[0].learningItemId, sourcePage: 89, word: 'isolated', wordId }]);
});

it('inserts one card between isolate and isolation in each ordered group', () => {
  const current = groupWordIds(templateGroup(8, 'LV4'));
  const group = beforeRelatedPracticeIds(8, beforeRelatedCardsPracticeIds(8, current));
  const { beforeWordIds, afterWordIds } = proof.practiceProjection;
  expect(beforeWordIds).toHaveLength(101);
  expect(group).toEqual([...beforeWordIds.slice(0, 38), wordId, ...beforeWordIds.slice(38)]);
  expect(group.slice(37, 40)).toEqual(['W003572', wordId, 'W003573']);
  expect(group).toEqual(afterWordIds);
  expect(unitsFor({ track: '7000', publisher: 'ivy', volume: 'LV4' }).find(u => u.unit === 8)!.wordIds).toEqual(current);
  expect(beforeSharedU21PracticeIds(8, current)).toEqual(proof.practiceProjection.beforeWordIds);
  expect(beforeSharedU21PracticeIds(8, proof.practiceProjection.beforeWordIds)).toEqual(proof.practiceProjection.beforeWordIds);
  expect(beforeSharedU21PracticeIds(8, group)).toEqual(beforeWordIds);
  expect(() => beforeSharedU21PracticeIds(8, group.filter(id => id !== 'W003572'))).toThrow('unrecorded');
  expect(() => beforeSharedU21PracticeIds(8, [...group, wordId])).toThrow('unrecorded');
});

it('resolves isolated once on import in both dictionaries and preserves the draft record', () => {
  const input = ['isolate', 'isolated', 'isolation'].map((word, i) => ({ word, meaning: '', row: i + 2 }));
  const prior = JSON.parse(beforeIsolatedU08Text(starter, text(starter)));
  expect(matchImportRows(input, prior.words).map(m => m.status)).toEqual(['matched', 'pending', 'matched']);
  for (const list of [words, pack.words] as WordRecord[][]) {
    expect(selectedImportIds(matchImportRows(input, list), {})).toEqual({ ids: ['W003572', wordId, 'W003573'], duplicates: 0 });
    expect(list.filter(w => w.wordId === wordId || w.wordVariants?.includes('isolated'))).toMatchObject([{
      wordId, word: 'isolated', level: 'LV4', pos: 'adj.', meaningZh: '隔絕的；孤立的', status: 'draft',
    }]);
  }
});

it('authenticates all five payloads and restores the prior release', () => {
  for (const [path, spec] of Object.entries(proof.files)) {
    const current = text(path);
    expect(sha(current), path).toBe(spec.afterHash);
    expect(sha(beforeIsolatedU08Text(path, current)), path).toBe(spec.beforeHash);
    expect(() => beforeIsolatedU08Text(path, current + ' ')).toThrow('drift');
  }
});

it('matches full and starter metadata to their current records', () => {
  const meta = JSON.parse(text('public/data/v1/meta.json'));
  const digest = createHash('sha256');
  for (const name of ['words', 'senses', 'examples', 'relations', 'morphemes', 'notes', 'exam_priority', 'hooks', 'media']) {
    digest.update(text('public/data/v1/' + name + '.json'));
  }
  expect(words).toHaveLength(6140);
  expect(meta.counts.words).toBe(words.length);
  expect(meta.wordsHash).toBe(sha(text(full)));
  expect(meta.contentHash).toBe(digest.digest('hex'));
  const { meta: compact, ...datasets } = pack;
  expect(pack.words).toHaveLength(5850);
  expect(compact.counts.words).toBe(pack.words.length);
  expect(compact.wordsHash).toBe('sa:' + sha(JSON.stringify(pack.words)));
  expect(compact.contentHash).toBe('sa:' + sha(JSON.stringify({ sourceHash: meta.contentHash, datasets })));
});

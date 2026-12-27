import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import proof from '../../../docs/issue60/w1/lv4-u23-avenge.json';
import { beforeAvengeU23Text, beforeHeadwordsU23PracticeIds, beforePage228Text, beforeRelatedCardsPracticeIds, beforeSharedU21PracticeIds } from './lv4Published.testSupport';
import { groupWordIds } from './groupScope';
import { matchImportRows, selectedImportIds } from './groupImport';
import { templateGroup, unitItems } from './model';
import { practiceIds } from '../vocabulary/model';
import { unitsFor } from '../vocabulary/textbookCatalog';
import type { WordRecord } from '../../db/types';

const text = (path: string) => beforePage228Text(path, readFileSync(path, 'utf8').replaceAll('\r\n', '\n'));
const sha = (value: string) => createHash('sha256').update(value).digest('hex');
const wordId = 'W006576';
const full = 'public/data/v1/words.json';
const starter = 'public/data/v1/sa-pack.json';
const words: WordRecord[] = JSON.parse(text(full));
const pack = JSON.parse(text(starter));
const record = words.find(row => row.wordId === wordId)!;

it('links only the unnumbered page 248 headword and keeps it read-only', () => {
  expect(sha(text('scripts/sources/LV4Unit23.json'))).toBe(proof.sourceLfSha256);
  const linked = unitItems(23, 'LV4').filter(row => row.officialWordId === wordId);
  expect(linked).toMatchObject([{
    learningItemId: 'LI-LV4U23-V008', displayWord: 'avenge', lexemeRef: wordId,
    sourcePage: 248, sourceRole: 'unnumbered_headword', sensePos: 'vt.', targetMeaningZh: '報仇',
    officialSenseId: null, practiceMode: 'read_only', review: 'source_checked_text_only',
  }]);
  expect(practiceIds(linked)).toEqual([]);
  expect(record).toMatchObject({ word: 'avenge', wordVariants: ['avenge'], level: 'LV4',
    pos: 'vt.', meaningZh: '報仇', status: 'draft' });
});

it('retains revenge and inserts avenge between the same two existing cards', () => {
  const latest = groupWordIds(templateGroup(23, 'LV4'));
  const ids = beforeHeadwordsU23PracticeIds(beforeRelatedCardsPracticeIds(23, latest));
  const { beforeWordIds, afterWordIds } = proof.practiceProjection;
  expect(beforeWordIds).toHaveLength(94);
  expect(ids).toEqual([...beforeWordIds.slice(0, 7), wordId, ...beforeWordIds.slice(7)]);
  expect(ids.slice(6, 9)).toEqual(['W003860', wordId, 'W003895']);
  expect(ids).toEqual(afterWordIds);
  const live = unitsFor({ track: '7000', publisher: 'ivy', volume: 'LV4' }).find(u => u.unit === 23)!.wordIds;
  expect(live).toEqual(latest);
  expect(beforeHeadwordsU23PracticeIds(beforeRelatedCardsPracticeIds(23, live))).toEqual(ids);
  expect(beforeSharedU21PracticeIds(23, ids)).toEqual(beforeWordIds);
  expect(() => beforeSharedU21PracticeIds(23, ids.filter(id => id !== 'W003860'))).toThrow('unrecorded');
  expect(() => beforeSharedU21PracticeIds(23, [...ids, wordId])).toThrow('unrecorded');
});

it('resolves both spellings independently after the starter update', () => {
  const rows = ['revenge', 'avenge'].map((word, i) => ({ word, meaning: '', row: i + 2 }));
  const prior = JSON.parse(beforeAvengeU23Text(starter, text(starter)));
  expect(matchImportRows(rows, prior.words).map(m => m.status)).toEqual(['matched', 'pending']);
  expect(selectedImportIds(matchImportRows(rows, pack.words), {}))
    .toEqual({ ids: ['W003860', wordId], duplicates: 0 });
  for (const list of [words, pack.words] as WordRecord[][]) {
    expect(list.filter(row => row.wordId === wordId || row.wordVariants?.includes('avenge'))).toEqual([record]);
  }
});

it('authenticates all five current files and exactly restores their predecessors', () => {
  for (const [path, spec] of Object.entries(proof.files)) {
    const current = text(path);
    expect(sha(current), path).toBe(spec.afterHash);
    const prior = beforeAvengeU23Text(path, current);
    expect(sha(prior), path).toBe(spec.beforeHash);
    expect(() => beforeAvengeU23Text(path, current + ' ')).toThrow('drift');
  }
});

it('keeps both dictionary revisions consistent with their full payloads', () => {
  const meta = JSON.parse(text('public/data/v1/meta.json'));
  const digest = createHash('sha256');
  for (const name of ['words', 'senses', 'examples', 'relations', 'morphemes', 'notes', 'exam_priority', 'hooks', 'media']) {
    digest.update(text('public/data/v1/' + name + '.json'));
  }
  expect(words).toHaveLength(6126);
  expect(meta.counts.words).toBe(words.length);
  expect(meta.wordsHash).toBe(sha(text(full)));
  expect(meta.contentHash).toBe(digest.digest('hex'));
  const { meta: starterMeta, ...datasets } = pack;
  expect(pack.words).toHaveLength(5835);
  expect(starterMeta.counts.words).toBe(pack.words.length);
  expect(starterMeta.wordsHash).toBe('sa:' + sha(JSON.stringify(pack.words)));
  expect(starterMeta.contentHash).toBe('sa:' + sha(JSON.stringify({ sourceHash: meta.contentHash, datasets })));
});

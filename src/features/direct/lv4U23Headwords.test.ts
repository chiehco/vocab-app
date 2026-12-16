import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import proof from '../../../docs/issue60/w1/lv4-u23-cyclone-stocking.json';
import type { WordRecord } from '../../db/types';
import { practiceIds } from '../vocabulary/model';
import { unitsFor } from '../vocabulary/textbookCatalog';
import { groupWordIds } from './groupScope';
import { matchImportRows, selectedImportIds } from './groupImport';
import { beforeHeadwordsU23PracticeIds, beforeHeadwordsU23Text, beforeNylonU24Text, beforeRelatedCardsPracticeIds, beforeSharedU21PracticeIds } from './lv4Published.testSupport';
import { templateGroup, unitItems } from './model';

const text = (path: string) => beforeNylonU24Text(path, readFileSync(path, 'utf8').replaceAll('\r\n', '\n'));
const sha = (value: string) => createHash('sha256').update(value).digest('hex');
const full = 'public/data/v1/words.json';
const starter = 'public/data/v1/sa-pack.json';
const words: WordRecord[] = JSON.parse(text(full));
const pack = JSON.parse(text(starter));
const ids = ['W006578', 'W003923'];

it('keeps the two U23 headwords in their original roles without unlocking textbook practice', () => {
  expect(sha(text('scripts/sources/LV4Unit23.json'))).toBe(proof.sourceLfSha256);
  const rows = unitItems(23, 'LV4').filter(row => ids.includes(row.officialWordId ?? ''));
  expect(rows).toMatchObject([
    { learningItemId: 'LI-LV4U23-V024', displayWord: 'cyclone', sourcePage: 252,
      sourceRole: 'unnumbered_headword', targetMeaningZh: '旋風；氣旋' },
    { learningItemId: 'LI-LV4U23-V032', displayWord: 'stocking', sourcePage: 253,
      sourceRole: 'main', targetMeaningZh: '（女用）長襪' },
  ]);
  rows.forEach((r, i) => expect(r).toMatchObject({
    sensePos: 'n.', officialWordId: ids[i], lexemeRef: ids[i], officialSenseId: null,
    practiceMode: 'read_only', review: 'source_checked_text_only',
  }));
  expect(practiceIds(rows)).toEqual([]);
  expect(proof.links).toEqual(rows.map(r => ({
    learningItemId: r.learningItemId, sourcePage: r.sourcePage, word: r.displayWord, wordId: r.officialWordId,
  })));
});

it('adds two distinct cards in source order and retains avenge', () => {
  const latest = groupWordIds(templateGroup(23, 'LV4'));
  const group = beforeRelatedCardsPracticeIds(23, latest);
  const { beforeWordIds: prior, afterWordIds } = proof.practiceProjection;
  expect(prior).toHaveLength(95);
  expect(prior[7]).toBe('W006576');
  expect(group).toEqual([...prior.slice(0, 23), ids[0], ...prior.slice(23, 30), ids[1], ...prior.slice(30)]);
  expect(group).toEqual(afterWordIds);
  expect(unitsFor({ track: '7000', publisher: 'ivy', volume: 'LV4' }).find(u => u.unit === 23)!.wordIds).toEqual(latest);
  expect(beforeHeadwordsU23PracticeIds(group)).toEqual(prior);
  expect(beforeSharedU21PracticeIds(23, group)).toEqual(prior.filter(id => id !== 'W006576'));
  for (const id of ids) expect(() => beforeSharedU21PracticeIds(23, group.filter(x => x !== id))).toThrow('unrecorded');
  expect(() => beforeSharedU21PracticeIds(23, [...group, ids[1]])).toThrow('unrecorded');
});

it('reuses the full stocking record and imports singular and plural as one card', () => {
  const input = ['cyclone', 'stocking', 'stockings'].map((word, i) => ({ word, meaning: '', row: i + 2 }));
  const oldPack = JSON.parse(beforeHeadwordsU23Text(starter, text(starter)));
  const oldWords: WordRecord[] = JSON.parse(beforeHeadwordsU23Text(full, text(full)));
  const stocking = oldWords.find(w => w.wordId === ids[1]);
  expect(stocking).toMatchObject({ word: 'stocking(s)', wordVariants: ['stocking', 'stockings'], pos: 'n.', status: 'draft' });
  expect(words.filter(w => w.wordId !== ids[0])).toEqual(oldWords);
  expect(matchImportRows(input, oldPack.words).map(m => m.status)).toEqual(['pending', 'pending', 'pending']);
  expect(matchImportRows(input, oldWords).map(m => m.status)).toEqual(['pending', 'matched', 'matched']);
  for (const list of [words, pack.words] as WordRecord[][]) {
    expect(selectedImportIds(matchImportRows(input, list), {})).toEqual({ ids, duplicates: 1 });
    expect(list.filter(w => w.wordId === ids[1] || w.wordVariants?.some(v => ['stocking', 'stockings'].includes(v)))).toEqual([stocking]);
    expect(list.filter(w => w.wordId === ids[0] || w.wordVariants?.includes('cyclone'))).toMatchObject([{
      wordId: ids[0], word: 'cyclone', level: 'LV4', pos: 'n.', meaningZh: '旋風；氣旋', status: 'draft',
    }]);
  }
});

it('authenticates all five payloads and restores the prior release', () => {
  for (const [path, spec] of Object.entries(proof.files)) {
    const current = text(path);
    expect(sha(current), path).toBe(spec.afterHash);
    expect(sha(beforeHeadwordsU23Text(path, current)), path).toBe(spec.beforeHash);
    expect(() => beforeHeadwordsU23Text(path, current + ' ')).toThrow('drift');
  }
});

it('matches full and starter metadata to their current records', () => {
  const meta = JSON.parse(text('public/data/v1/meta.json'));
  const digest = createHash('sha256');
  for (const name of ['words', 'senses', 'examples', 'relations', 'morphemes', 'notes', 'exam_priority', 'hooks', 'media']) {
    digest.update(text('public/data/v1/' + name + '.json'));
  }
  expect(words).toHaveLength(6130);
  expect(meta.counts.words).toBe(words.length);
  expect(meta.wordsHash).toBe(sha(text(full)));
  expect(meta.contentHash).toBe(digest.digest('hex'));
  const { meta: compact, ...datasets } = pack;
  expect(pack.words).toHaveLength(5840);
  expect(compact.counts.words).toBe(pack.words.length);
  expect(compact.wordsHash).toBe('sa:' + sha(JSON.stringify(pack.words)));
  expect(compact.contentHash).toBe('sa:' + sha(JSON.stringify({ sourceHash: meta.contentHash, datasets })));
});

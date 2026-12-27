import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import proof from '../../../docs/issue60/w1/lv4-u24-nylon.json';
import type { WordRecord } from '../../db/types';
import { practiceIds } from '../vocabulary/model';
import { unitsFor } from '../vocabulary/textbookCatalog';
import { groupWordIds } from './groupScope';
import { matchImportRows, selectedImportIds } from './groupImport';
import { beforeEmbarrassingU03Text, beforeNylonU24Text, beforeRelatedCardsPracticeIds, beforeSharedU21PracticeIds } from './lv4Published.testSupport';
import { templateGroup, unitItems } from './model';

const text = (path: string) => beforeEmbarrassingU03Text(path, readFileSync(path, 'utf8').replaceAll('\r\n', '\n'));
const sha = (value: string) => createHash('sha256').update(value).digest('hex');
const full = 'public/data/v1/words.json';
const starter = 'public/data/v1/sa-pack.json';
const words: WordRecord[] = JSON.parse(text(full));
const pack = JSON.parse(text(starter));
const wordId = 'W006598';

it('links only the unnumbered U24 nylon entry and keeps it read-only', () => {
  expect(sha(text('scripts/sources/LV4Unit24.json'))).toBe(proof.sourceLfSha256);
  const rows = unitItems(24, 'LV4').filter(row => row.officialWordId === wordId);
  expect(rows).toMatchObject([{
    learningItemId: 'LI-LV4U24-V013', sourcePage: 259, displayWord: 'nylon', lexemeRef: wordId,
    sensePos: 'n.', targetMeaningZh: '尼龍', sourceRole: 'unnumbered_headword', officialSenseId: null,
    practiceMode: 'read_only', review: 'source_checked_text_only',
  }]);
  expect(practiceIds(rows)).toEqual([]);
  expect(proof.links).toEqual([{ learningItemId: rows[0].learningItemId, sourcePage: 259, word: 'nylon', wordId }]);
});

it('inserts one card between linen and lousy in each ordered group', () => {
  const latest = groupWordIds(templateGroup(24, 'LV4'));
  const group = beforeRelatedCardsPracticeIds(24, latest);
  const { beforeWordIds, afterWordIds } = proof.practiceProjection;
  expect(beforeWordIds).toHaveLength(85);
  expect(group).toEqual([...beforeWordIds.slice(0, 12), wordId, ...beforeWordIds.slice(12)]);
  expect(group.slice(11, 14)).toEqual(['W003600', wordId, 'W003610']);
  expect(group).toEqual(afterWordIds);
  expect(unitsFor({ track: '7000', publisher: 'ivy', volume: 'LV4' }).find(u => u.unit === 24)!.wordIds).toEqual(latest);
  expect(beforeSharedU21PracticeIds(24, group)).toEqual(beforeWordIds);
  expect(() => beforeSharedU21PracticeIds(24, group.filter(id => id !== 'W003600'))).toThrow('unrecorded');
  expect(() => beforeSharedU21PracticeIds(24, [...group, wordId])).toThrow('unrecorded');
});

it('resolves nylon once on import in both dictionaries and preserves the draft record', () => {
  const input = ['linen', 'nylon', 'lousy'].map((word, i) => ({ word, meaning: '', row: i + 2 }));
  const prior = JSON.parse(beforeNylonU24Text(starter, text(starter)));
  expect(matchImportRows(input, prior.words).map(m => m.status)).toEqual(['matched', 'pending', 'matched']);
  for (const list of [words, pack.words] as WordRecord[][]) {
    expect(selectedImportIds(matchImportRows(input, list), {})).toEqual({ ids: ['W003600', wordId, 'W003610'], duplicates: 0 });
    expect(list.filter(w => w.wordId === wordId || w.wordVariants?.includes('nylon'))).toMatchObject([{
      wordId, word: 'nylon', level: 'LV4', pos: 'n.', meaningZh: '尼龍', status: 'draft',
    }]);
  }
});

it('authenticates all five payloads and restores the prior release', () => {
  for (const [path, spec] of Object.entries(proof.files)) {
    const current = text(path);
    expect(sha(current), path).toBe(spec.afterHash);
    expect(sha(beforeNylonU24Text(path, current)), path).toBe(spec.beforeHash);
    expect(() => beforeNylonU24Text(path, current + ' ')).toThrow('drift');
  }
});

it('matches full and starter metadata to their current records', () => {
  const meta = JSON.parse(text('public/data/v1/meta.json'));
  const digest = createHash('sha256');
  for (const name of ['words', 'senses', 'examples', 'relations', 'morphemes', 'notes', 'exam_priority', 'hooks', 'media']) {
    digest.update(text('public/data/v1/' + name + '.json'));
  }
  expect(words).toHaveLength(6131);
  expect(meta.counts.words).toBe(words.length);
  expect(meta.wordsHash).toBe(sha(text(full)));
  expect(meta.contentHash).toBe(digest.digest('hex'));
  const { meta: compact, ...datasets } = pack;
  expect(pack.words).toHaveLength(5841);
  expect(compact.counts.words).toBe(pack.words.length);
  expect(compact.wordsHash).toBe('sa:' + sha(JSON.stringify(pack.words)));
  expect(compact.contentHash).toBe('sa:' + sha(JSON.stringify({ sourceHash: meta.contentHash, datasets })));
});

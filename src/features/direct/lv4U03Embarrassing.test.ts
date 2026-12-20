import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import proof from '../../../docs/issue60/w1/lv4-u03-embarrassing.json';
import type { WordRecord } from '../../db/types';
import { practiceIds } from '../vocabulary/model';
import { unitsFor } from '../vocabulary/textbookCatalog';
import { groupWordIds } from './groupScope';
import { matchImportRows, selectedImportIds } from './groupImport';
import { beforeEmbarrassingU03Text, beforeHeadwordsU04Text, beforeRelatedCardsPracticeIds, beforeSharedU21PracticeIds } from './lv4Published.testSupport';
import { templateGroup, unitItems } from './model';

const text = (path: string) => beforeHeadwordsU04Text(path, readFileSync(path, 'utf8').replaceAll('\r\n', '\n'));
const sha = (value: string) => createHash('sha256').update(value).digest('hex');
const full = 'public/data/v1/words.json';
const starter = 'public/data/v1/sa-pack.json';
const words: WordRecord[] = JSON.parse(text(full));
const pack = JSON.parse(text(starter));
const wordId = 'W006161';

it('links only the unnumbered U03 adjective embarrassing and keeps it read-only', () => {
  expect(sha(text('scripts/sources/LV4Unit3.json'))).toBe(proof.sourceLfSha256);
  const rows = unitItems(3, 'LV4').filter(row => row.officialWordId === wordId);
  expect(rows).toMatchObject([{
    learningItemId: 'LI-LV4U03-V037', sourcePage: 30, displayWord: 'embarrassing', lexemeRef: wordId,
    sensePos: 'adj.', targetMeaningZh: '令人尷尬的', sourceRole: 'unnumbered_headword', officialSenseId: null,
    practiceMode: 'read_only', review: 'source_checked_text_only',
  }]);
  expect(unitItems(3, 'LV4').find(row => row.displayWord === 'embarrassed')).toMatchObject({
    sourcePage: 30, sensePos: 'adj.', targetMeaningZh: '感到尷尬的', officialWordId: 'W006162',
  });
  expect(practiceIds(rows)).toEqual([]);
  expect(proof.links).toEqual([{ learningItemId: rows[0].learningItemId, sourcePage: 30, word: 'embarrassing', wordId }]);
});

it('inserts one card between embarrass and embarrassed in each ordered group', () => {
  const latest = groupWordIds(templateGroup(3, 'LV4'));
  const group = beforeRelatedCardsPracticeIds(3, latest);
  const { beforeWordIds, afterWordIds } = proof.practiceProjection;
  expect(beforeWordIds).toHaveLength(91);
  expect(group).toEqual([...beforeWordIds.slice(0, 36), wordId, ...beforeWordIds.slice(36)]);
  expect(group.slice(35, 38)).toEqual(['W003346', wordId, 'W006162']);
  expect(group).toEqual(afterWordIds);
  expect(unitsFor({ track: '7000', publisher: 'ivy', volume: 'LV4' }).find(u => u.unit === 3)!.wordIds).toEqual(latest);
  expect(beforeSharedU21PracticeIds(3, group)).toEqual(beforeWordIds);
  expect(() => beforeSharedU21PracticeIds(3, group.filter(id => id !== 'W003346'))).toThrow('unrecorded');
  expect(() => beforeSharedU21PracticeIds(3, [...group, wordId])).toThrow('unrecorded');
});

it('resolves embarrassing once on import in both dictionaries and preserves the draft record', () => {
  const input = ['embarrass', 'embarrassing', 'embarrassed'].map((word, i) => ({ word, meaning: '', row: i + 2 }));
  const prior = JSON.parse(beforeEmbarrassingU03Text(starter, text(starter)));
  expect(matchImportRows(input, prior.words).map(m => m.status)).toEqual(['matched', 'pending', 'matched']);
  for (const list of [words, pack.words] as WordRecord[][]) {
    expect(selectedImportIds(matchImportRows(input, list), {})).toEqual({ ids: ['W003346', wordId, 'W006162'], duplicates: 0 });
    expect(list.filter(w => w.wordId === wordId || w.wordVariants?.includes('embarrassing'))).toMatchObject([{
      wordId, word: 'embarrassing', level: 'LV4', pos: 'adj.', meaningZh: '令人尷尬的', status: 'draft',
    }]);
  }
});

it('authenticates all five payloads and restores the prior release', () => {
  for (const [path, spec] of Object.entries(proof.files)) {
    const current = text(path);
    expect(sha(current), path).toBe(spec.afterHash);
    expect(sha(beforeEmbarrassingU03Text(path, current)), path).toBe(spec.beforeHash);
    expect(() => beforeEmbarrassingU03Text(path, current + ' ')).toThrow('drift');
  }
});

it('matches full and starter metadata to their current records', () => {
  const meta = JSON.parse(text('public/data/v1/meta.json'));
  const digest = createHash('sha256');
  for (const name of ['words', 'senses', 'examples', 'relations', 'morphemes', 'notes', 'exam_priority', 'hooks', 'media']) {
    digest.update(text('public/data/v1/' + name + '.json'));
  }
  expect(words).toHaveLength(6132);
  expect(meta.counts.words).toBe(words.length);
  expect(meta.wordsHash).toBe(sha(text(full)));
  expect(meta.contentHash).toBe(digest.digest('hex'));
  const { meta: compact, ...datasets } = pack;
  expect(pack.words).toHaveLength(5842);
  expect(compact.counts.words).toBe(pack.words.length);
  expect(compact.wordsHash).toBe('sa:' + sha(JSON.stringify(pack.words)));
  expect(compact.contentHash).toBe('sa:' + sha(JSON.stringify({ sourceHash: meta.contentHash, datasets })));
});

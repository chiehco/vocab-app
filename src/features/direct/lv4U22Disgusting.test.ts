import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import proof from '../../../docs/issue60/w1/lv4-u22-disgusting.json';
import type { WordRecord } from '../../db/types';
import { practiceIds } from '../vocabulary/model';
import { unitsFor } from '../vocabulary/textbookCatalog';
import { groupWordIds } from './groupScope';
import { matchImportRows, selectedImportIds } from './groupImport';
import { beforeDisgustingU22Text, beforeHeadwordsU23Text, beforeRelatedCardsPracticeIds, beforeSharedU21PracticeIds } from './lv4Published.testSupport';
import { templateGroup, unitItems } from './model';

const text = (path: string) => beforeHeadwordsU23Text(path, readFileSync(path, 'utf8').replaceAll('\r\n', '\n'));
const sha = (value: string) => createHash('sha256').update(value).digest('hex');
const full = 'public/data/v1/words.json';
const starter = 'public/data/v1/sa-pack.json';
const words: WordRecord[] = JSON.parse(text(full));
const pack = JSON.parse(text(starter));
const forms = ['disgust', 'disgusted', 'disgusting'];
const ids = ['W003304', 'W006546', 'W006547'];

it('distinguishes the feeling from its cause and keeps the textbook entries read-only', () => {
  expect(sha(text('scripts/sources/LV4Unit22.json'))).toBe(proof.sourceLfSha256);
  const rows = unitItems(22, 'LV4').filter(row => ids.includes(row.officialWordId ?? ''));
  expect(rows.map(r => [r.displayWord, r.officialWordId, r.lexemeRef])).toEqual(forms.map((form, i) => [form, ids[i], ids[i]]));
  expect(rows.slice(1)).toMatchObject([
    { learningItemId: 'LI-LV4U22-V010', sourcePage: 237, sensePos: 'a.', targetMeaningZh: '感到厭惡的（修飾人）' },
    { learningItemId: 'LI-LV4U22-V011', sourcePage: 237, sensePos: 'a.', targetMeaningZh: '令人厭惡的（修飾事物）',
      sourceRole: 'unnumbered_headword', officialSenseId: null, practiceMode: 'read_only', review: 'source_checked_text_only' },
  ]);
  expect(practiceIds(rows)).toEqual([]);
  expect(proof.links).toEqual([{ learningItemId: rows[2].learningItemId, word: forms[2], wordId: ids[2] }]);
});

it('adds only the new adjective after disgusted in both ordered unit groups', () => {
  const latest = groupWordIds(templateGroup(22, 'LV4'));
  const group = beforeRelatedCardsPracticeIds(22, latest);
  const { beforeWordIds, afterWordIds } = proof.practiceProjection;
  expect(beforeWordIds).toHaveLength(88);
  expect(group).toEqual([...beforeWordIds.slice(0, 10), ids[2], ...beforeWordIds.slice(10)]);
  expect(group.slice(8, 11)).toEqual(ids);
  expect(group).toEqual(afterWordIds);
  expect(unitsFor({ track: '7000', publisher: 'ivy', volume: 'LV4' }).find(u => u.unit === 22)!.wordIds).toEqual(latest);
  expect(beforeSharedU21PracticeIds(22, group)).toEqual(beforeWordIds);
  expect(() => beforeSharedU21PracticeIds(22, group.filter(id => id !== ids[1]))).toThrow('unrecorded');
  expect(() => beforeSharedU21PracticeIds(22, [...group, ids[2]])).toThrow('unrecorded');
});

it('imports each form separately and preserves draft status in both dictionaries', () => {
  const input = forms.map((word, i) => ({ word, meaning: '', row: i + 2 }));
  const prior = JSON.parse(beforeDisgustingU22Text(starter, text(starter)));
  expect(matchImportRows(input, prior.words).map(m => m.status)).toEqual(['matched', 'matched', 'pending']);
  for (const list of [words, pack.words] as WordRecord[][]) {
    expect(selectedImportIds(matchImportRows(input, list), {})).toEqual({ ids, duplicates: 0 });
    expect(list.filter(w => w.wordId === ids[2] || w.wordVariants?.includes(forms[2]))).toMatchObject([{
      wordId: ids[2], word: forms[2], level: 'LV4', pos: 'a.', meaningZh: '令人厭惡的（修飾事物）', status: 'draft',
    }]);
  }
});

it('authenticates all five payloads and restores the prior release', () => {
  for (const [path, spec] of Object.entries(proof.files)) {
    const current = text(path);
    expect(sha(current), path).toBe(spec.afterHash);
    expect(sha(beforeDisgustingU22Text(path, current)), path).toBe(spec.beforeHash);
    expect(() => beforeDisgustingU22Text(path, current + ' ')).toThrow('drift');
  }
});

it('matches full and starter metadata to their current records', () => {
  const meta = JSON.parse(text('public/data/v1/meta.json'));
  const digest = createHash('sha256');
  for (const name of ['words', 'senses', 'examples', 'relations', 'morphemes', 'notes', 'exam_priority', 'hooks', 'media']) {
    digest.update(text('public/data/v1/' + name + '.json'));
  }
  expect(words).toHaveLength(6129);
  expect(meta.counts.words).toBe(words.length);
  expect(meta.wordsHash).toBe(sha(text(full)));
  expect(meta.contentHash).toBe(digest.digest('hex'));
  const { meta: compact, ...datasets } = pack;
  expect(pack.words).toHaveLength(5838);
  expect(compact.counts.words).toBe(pack.words.length);
  expect(compact.wordsHash).toBe('sa:' + sha(JSON.stringify(pack.words)));
  expect(compact.contentHash).toBe('sa:' + sha(JSON.stringify({ sourceHash: meta.contentHash, datasets })));
});

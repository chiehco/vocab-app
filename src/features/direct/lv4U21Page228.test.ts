import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import proof from '../../../docs/issue60/w1/lv4-u21-page228.json';
import type { WordRecord } from '../../db/types';
import { practiceIds } from '../vocabulary/model';
import { unitsFor } from '../vocabulary/textbookCatalog';
import { matchImportRows, selectedImportIds } from './groupImport';
import { groupWordIds } from './groupScope';
import { beforeDisgustingU22Text, beforePage228PracticeIds, beforeRelatedCardsPracticeIds, beforePage228Text } from './lv4Published.testSupport';
import { templateGroup, unitItems } from './model';

const text = (path: string) => beforeDisgustingU22Text(path, readFileSync(path, 'utf8').replaceAll('\r\n', '\n'));
const sha = (s: string) => createHash('sha256').update(s).digest('hex');
const data = 'public/data/v1/';
const words: WordRecord[] = JSON.parse(text(data + 'words.json'));
const starter = data + 'sa-pack.json';
const pack = JSON.parse(text(starter));
const pairs = [
  ['LI-LV4U21-V017', 'bankruptcy', 'W006521', 'n.', '破產'],
  ['LI-LV4U21-V019', 'penniless', 'W006522', 'a.', '身無分文的'],
] as const;

it('connects exactly two unnumbered entries without releasing questions or senses', () => {
  expect(sha(text('scripts/sources/LV4Unit21.json'))).toBe(proof.sourceLfSha256);
  const rows = unitItems(21, 'LV4');
  expect(proof.links).toEqual(pairs.map(([learningItemId, word, wordId]) => ({ learningItemId, word, wordId })));
  for (const [learningItemId, word, wordId, pos, meaningZh] of pairs) {
    const linked = rows.filter(row => row.officialWordId === wordId);
    expect(linked).toMatchObject([{
      learningItemId, displayWord: word, lexemeRef: wordId, sourcePage: 228,
      sourceRole: 'unnumbered_headword', sensePos: pos, targetMeaningZh: meaningZh,
      practiceMode: 'read_only', officialSenseId: null, review: 'source_checked_text_only',
    }]);
    expect(practiceIds(linked)).toEqual([]);
    const records = words.filter(w => w.wordId === wordId || w.wordVariants?.includes(word));
    expect(records).toMatchObject([{ wordId, word, wordVariants: [word], level: 'LV4', pos, meaningZh, status: 'draft' }]);
    expect(pack.words.filter((w: WordRecord) => w.wordId === wordId || w.wordVariants?.includes(word))).toEqual(records);
  }
});

it('keeps all prior cards in order, including just one shared witch/wizard card', () => {
  const latest = groupWordIds(templateGroup(21, 'LV4'));
  const ids = beforeRelatedCardsPracticeIds(21, latest);
  const { beforeWordIds, afterWordIds } = proof.practiceProjection;
  expect(beforeWordIds).toHaveLength(77);
  expect(ids).toEqual([...beforeWordIds.slice(0, 15), 'W006521', 'W003113', 'W006522', ...beforeWordIds.slice(16)]);
  expect(ids.filter(id => id === 'W004001')).toHaveLength(1);
  expect(ids).toEqual(afterWordIds);
  expect(unitsFor({ track: '7000', publisher: 'ivy', volume: 'LV4' }).find(u => u.unit === 21)!.wordIds).toEqual(latest);
  expect(beforePage228PracticeIds(ids)).toEqual(beforeWordIds);
  for (const omit of ['W006521', 'W003113', 'W006522']) {
    expect(() => beforePage228PracticeIds(ids.filter(id => id !== omit))).toThrow('unrecorded');
  }
});

it('keeps bankrupt, bankruptcy, broke and penniless distinct when importing groups', () => {
  const input = ['bankrupt', 'bankruptcy', 'broke', 'penniless'].map((word, i) => ({ word, row: i + 2, meaning: '' }));
  const prior = JSON.parse(beforePage228Text(starter, text(starter)));
  expect(matchImportRows(input, prior.words).map(m => m.status)).toEqual(['matched', 'pending', 'matched', 'pending']);
  for (const dictionary of [pack.words, words]) {
    expect(selectedImportIds(matchImportRows(input, dictionary), {}))
      .toEqual({ ids: ['W003091', 'W006521', 'W003113', 'W006522'], duplicates: 0 });
  }
});

it('authenticates the current release and restores the five predecessors byte for byte', () => {
  for (const [path, spec] of Object.entries(proof.files)) {
    const current = text(path);
    expect(sha(current), path).toBe(spec.afterHash);
    expect(sha(beforePage228Text(path, current)), path).toBe(spec.beforeHash);
    expect(() => beforePage228Text(path, current + ' ')).toThrow('drift');
  }
});

it('matches both metadata records to the exact dictionary payloads', () => {
  const meta = JSON.parse(text(data + 'meta.json'));
  const hash = createHash('sha256');
  for (const table of ['words', 'senses', 'examples', 'relations', 'morphemes', 'notes', 'exam_priority', 'hooks', 'media']) {
    hash.update(text(data + table + '.json'));
  }
  expect(meta.counts.words).toBe(6128);
  expect(meta.counts.words).toBe(words.length);
  expect(meta.wordsHash).toBe(sha(text(data + 'words.json')));
  expect(meta.contentHash).toBe(hash.digest('hex'));
  const { meta: compact, ...datasets } = pack;
  expect(compact.counts.words).toBe(5837);
  expect(compact.counts.words).toBe(pack.words.length);
  expect(compact.wordsHash).toBe('sa:' + sha(JSON.stringify(pack.words)));
  expect(compact.contentHash).toBe('sa:' + sha(JSON.stringify({ sourceHash: meta.contentHash, datasets })));
});

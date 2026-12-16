import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import proof from '../../../docs/issue60/w1/lv4-u14-headwords.json';
import type { WordRecord } from '../../db/types';
import { practiceIds } from '../vocabulary/model';
import { unitsFor } from '../vocabulary/textbookCatalog';
import { groupWordIds } from './groupScope';
import { matchImportRows, selectedImportIds } from './groupImport';
import { beforeHeadwordsU14Text, beforeHeadwordsU15Text, beforeRelatedCardsPracticeIds, beforeRelatedPracticeIds, beforeSharedU21PracticeIds } from './lv4Published.testSupport';
import { templateGroup, unitItems } from './model';

const text = (path: string) => beforeHeadwordsU15Text(path, readFileSync(path, 'utf8').replaceAll('\r\n', '\n'));
const sha = (value: string) => createHash('sha256').update(value).digest('hex');
const full = 'public/data/v1/words.json';
const starter = 'public/data/v1/sa-pack.json';
const words: WordRecord[] = JSON.parse(text(full));
const pack = JSON.parse(text(starter));
const entries = [
  ['W006426', 'impartial', 'adj.', '公平的；公正的', 'LI-LV4U14-V003', 149],
  ['W003470', 'greeting', 'n.', '招呼；問候；祝賀詞；問候語（此意恆用複數形）', 'LI-LV4U14-V011', 151],
  ['W006427', 'full-time', 'adj./adv.', '全職的；全職地', 'LI-LV4U14-V019', 153],
  ['W006428', 'part-time', 'adj./adv.', '兼職的；兼職地', 'LI-LV4U14-V020', 153],
  ['W006429', 'delighted', 'adj.', '感到高興的', 'LI-LV4U14-V025', 154],
  ['W003112', 'bridegroom', 'n.', '新郎（＝groom）', 'LI-LV4U14-V043', 159],
] as const;
const ids: string[] = entries.map(([id]) => id);

it('keeps six U14 headwords in source order and read-only', () => {
  expect(sha(text('scripts/sources/LV4Unit14.json'))).toBe(proof.sourceLfSha256);
  const matched = unitItems(14, 'LV4').filter(r => ids.includes(r.officialWordId ?? ''));
  expect(matched.filter(r => r.sourceRole === 'related')).toMatchObject([
    { learningItemId: 'LI-LV4U14-V116', displayWord: 'groom', officialWordId: 'W003112' },
  ]);
  const rows = matched.filter(r => r.sourceRole !== 'related');
  expect(rows).toMatchObject(entries.map(([wordId, displayWord, sensePos, targetMeaningZh, learningItemId, sourcePage]) => ({
    learningItemId, displayWord, sourcePage, sensePos, targetMeaningZh, officialWordId: wordId, lexemeRef: wordId,
    sourceRole: ['W003470', 'W006427', 'W003112'].includes(wordId) ? 'main' : 'unnumbered_headword', officialSenseId: null, practiceMode: 'read_only', review: 'source_checked_text_only',
  })));
  expect(practiceIds(rows)).toEqual([]);
  expect(proof.links).toEqual(rows.map(r => ({
    learningItemId: r.learningItemId, sourcePage: r.sourcePage, word: r.displayWord, wordId: r.officialWordId,
  })));
});

it('retains both shared dictionary records exactly in each dataset', () => {
  for (const [path, rows] of [[full, words], [starter, pack.words]] as const) {
    const old = JSON.parse(beforeHeadwordsU14Text(path, text(path)));
    const prior: WordRecord[] = old.words ?? old;
    for (const [wordId, word, wordVariants, status] of [
      ['W003470', 'greeting(s)', ['greeting', 'greetings'], 'reviewed'],
      ['W003112', 'bridegroom/groom', ['bridegroom', 'groom'], 'draft'],
    ] as const) {
      const record = prior.find(w => w.wordId === wordId);
      expect(record).toMatchObject({ word, wordVariants, status });
      expect(rows.filter((w: WordRecord) => w.wordId === wordId || wordVariants.some(v => w.wordVariants?.includes(v))))
        .toEqual([record]);
    }
  }
});

it('inserts all new cards without dropping, moving or duplicating prior members', () => {
  const current = groupWordIds(templateGroup(14, 'LV4'));
  const group = beforeRelatedPracticeIds(14, beforeRelatedCardsPracticeIds(14, current));
  const { beforeWordIds: prior, afterWordIds } = proof.practiceProjection;
  expect(prior).toHaveLength(91);
  const expected = [...prior];
  [2, 10, 18, 19, 24, 42].forEach((index, i) => expected.splice(index, 0, ids[i]));
  expect(group).toEqual(expected);
  expect(group).toEqual(afterWordIds);
  expect(unitsFor({ track: '7000', publisher: 'ivy', volume: 'LV4' }).find(u => u.unit === 14)!.wordIds).toEqual(current);
  expect(beforeSharedU21PracticeIds(14, current)).toEqual(proof.practiceProjection.beforeWordIds);
  expect(beforeSharedU21PracticeIds(14, proof.practiceProjection.beforeWordIds)).toEqual(proof.practiceProjection.beforeWordIds);
  expect(beforeSharedU21PracticeIds(14, group)).toEqual(prior);
  for (const id of ids) expect(() => beforeSharedU21PracticeIds(14, group.filter(x => x !== id))).toThrow('unrecorded');
  expect(() => beforeSharedU21PracticeIds(14, [...group, ids[2]])).toThrow('unrecorded');
});

it('imports the new spellings independently and retains each LV4 draft exactly once', () => {
  const input = entries.map(([, word], i) => ({ word, meaning: '', row: i + 2 }));
  const prior = JSON.parse(beforeHeadwordsU14Text(starter, text(starter)));
  expect(matchImportRows(input, prior.words).map(m => m.status)).toEqual(['pending', 'matched', 'pending', 'pending', 'pending', 'matched']);
  for (const list of [words, pack.words] as WordRecord[][]) {
    expect(selectedImportIds(matchImportRows(input, list), {})).toEqual({ ids, duplicates: 0 });
    const withAliases = [...input, { word: 'greetings', meaning: '', row: 8 }, { word: 'groom', meaning: '', row: 9 }];
    expect(selectedImportIds(matchImportRows(withAliases, list), {})).toEqual({ ids, duplicates: 2 });
    for (const [wordId, word, pos, meaningZh] of entries) {
      if (wordId === 'W003470' || wordId === 'W003112') continue;
      expect(list.filter(w => w.wordId === wordId || w.wordVariants?.includes(word)))
        .toMatchObject([{ wordId, word, pos, meaningZh, level: 'LV4', status: 'draft' }]);
    }
  }
});

it('authenticates all five payloads and restores the prior release', () => {
  for (const [path, spec] of Object.entries(proof.files)) {
    const current = text(path);
    expect(sha(current), path).toBe(spec.afterHash);
    expect(sha(beforeHeadwordsU14Text(path, current)), path).toBe(spec.beforeHash);
    expect(() => beforeHeadwordsU14Text(path, current + ' ')).toThrow('drift');
  }
});

it('matches full and starter metadata to their current records', () => {
  const meta = JSON.parse(text('public/data/v1/meta.json'));
  const digest = createHash('sha256');
  for (const name of ['words', 'senses', 'examples', 'relations', 'morphemes', 'notes', 'exam_priority', 'hooks', 'media']) {
    digest.update(text('public/data/v1/' + name + '.json'));
  }
  expect(words).toHaveLength(6164);
  expect(meta.counts.words).toBe(words.length);
  expect(meta.wordsHash).toBe(sha(text(full)));
  expect(meta.contentHash).toBe(digest.digest('hex'));
  const { meta: compact, ...datasets } = pack;
  expect(pack.words).toHaveLength(5875);
  expect(compact.counts.words).toBe(pack.words.length);
  expect(compact.wordsHash).toBe('sa:' + sha(JSON.stringify(pack.words)));
  expect(compact.contentHash).toBe('sa:' + sha(JSON.stringify({ sourceHash: meta.contentHash, datasets })));
});

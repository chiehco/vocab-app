import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import proof from '../../../docs/issue60/w1/lv4-u04-essentially-accomplished.json';
import type { WordRecord } from '../../db/types';
import { practiceIds } from '../vocabulary/model';
import { unitsFor } from '../vocabulary/textbookCatalog';
import { groupWordIds } from './groupScope';
import { matchImportRows, selectedImportIds } from './groupImport';
import { beforeHeadwordsU04Text, beforeHeadwordsU05Text, beforeRelatedCardsPracticeIds, beforeSharedU21PracticeIds } from './lv4Published.testSupport';
import { templateGroup, unitItems } from './model';

const text = (path: string) => beforeHeadwordsU05Text(path, readFileSync(path, 'utf8').replaceAll('\r\n', '\n'));
const sha = (value: string) => createHash('sha256').update(value).digest('hex');
const full = 'public/data/v1/words.json';
const starter = 'public/data/v1/sa-pack.json';
const words: WordRecord[] = JSON.parse(text(full));
const pack = JSON.parse(text(starter));
const ids = ['W006178', 'W006179'];
const forms = ['essential', 'essentially', 'accomplish', 'accomplished'];

it('keeps both U04 unnumbered entries read-only and preserves their printed meanings', () => {
  expect(sha(text('scripts/sources/LV4Unit4.json'))).toBe(proof.sourceLfSha256);
  const rows = unitItems(4, 'LV4').filter(r => ids.includes(r.officialWordId ?? ''));
  expect(rows).toMatchObject([
    { learningItemId: 'LI-LV4U04-V006', displayWord: 'essentially', sourcePage: 33,
      sensePos: 'adv.', targetMeaningZh: '本質上；基本上' },
    { learningItemId: 'LI-LV4U04-V010', displayWord: 'accomplished', sourcePage: 34,
      sensePos: 'adj.', targetMeaningZh: '熟練（於某種才藝）的；有造詣的' },
  ]);
  rows.forEach((row, i) => expect(row).toMatchObject({
    sourceRole: 'unnumbered_headword', officialWordId: ids[i], lexemeRef: ids[i],
    officialSenseId: null, practiceMode: 'read_only', review: 'source_checked_text_only',
  }));
  expect(practiceIds(rows)).toEqual([]);
  expect(proof.links).toEqual(rows.map(r => ({
    learningItemId: r.learningItemId, sourcePage: r.sourcePage, word: r.displayWord, wordId: r.officialWordId,
  })));
});

it('inserts each derived form after its base without reordering any prior card', () => {
  const latest = groupWordIds(templateGroup(4, 'LV4'));
  const group = beforeRelatedCardsPracticeIds(4, latest);
  const { beforeWordIds: prior, afterWordIds } = proof.practiceProjection;
  expect(prior).toHaveLength(106);
  expect(group).toEqual([...prior.slice(0, 5), ids[0], ...prior.slice(5, 8), ids[1], ...prior.slice(8)]);
  expect(group.slice(4, 6)).toEqual(['W003365', ids[0]]);
  expect(group.slice(8, 10)).toEqual(['W003017', ids[1]]);
  expect(group).toEqual(afterWordIds);
  expect(unitsFor({ track: '7000', publisher: 'ivy', volume: 'LV4' }).find(u => u.unit === 4)!.wordIds).toEqual(latest);
  expect(beforeSharedU21PracticeIds(4, group)).toEqual(prior);
  for (const id of ids) expect(() => beforeSharedU21PracticeIds(4, group.filter(x => x !== id))).toThrow('unrecorded');
  expect(() => beforeSharedU21PracticeIds(4, [...group, ids[1]])).toThrow('unrecorded');
});

it('imports four distinct forms and includes each draft record exactly once', () => {
  const input = forms.map((word, i) => ({ word, meaning: '', row: i + 2 }));
  const prior = JSON.parse(beforeHeadwordsU04Text(starter, text(starter)));
  expect(matchImportRows(input, prior.words).map(m => m.status)).toEqual(['matched', 'pending', 'matched', 'pending']);
  for (const list of [words, pack.words] as WordRecord[][]) {
    expect(selectedImportIds(matchImportRows(input, list), {})).toEqual({
      ids: ['W003365', ids[0], 'W003017', ids[1]], duplicates: 0,
    });
    expect(list.filter(w => ids.includes(w.wordId) || w.wordVariants?.some(v => ['essentially', 'accomplished'].includes(v))))
      .toMatchObject([
        { wordId: ids[0], word: 'essentially', pos: 'adv.', meaningZh: '本質上；基本上', level: 'LV4', status: 'draft' },
        { wordId: ids[1], word: 'accomplished', pos: 'adj.', meaningZh: '熟練（於某種才藝）的；有造詣的', level: 'LV4', status: 'draft' },
      ]);
  }
});

it('authenticates all five payloads and restores the prior release', () => {
  for (const [path, spec] of Object.entries(proof.files)) {
    const current = text(path);
    expect(sha(current), path).toBe(spec.afterHash);
    expect(sha(beforeHeadwordsU04Text(path, current)), path).toBe(spec.beforeHash);
    expect(() => beforeHeadwordsU04Text(path, current + ' ')).toThrow('drift');
  }
});

it('matches full and starter metadata to their current records', () => {
  const meta = JSON.parse(text('public/data/v1/meta.json'));
  const digest = createHash('sha256');
  for (const name of ['words', 'senses', 'examples', 'relations', 'morphemes', 'notes', 'exam_priority', 'hooks', 'media']) {
    digest.update(text('public/data/v1/' + name + '.json'));
  }
  expect(words).toHaveLength(6134);
  expect(meta.counts.words).toBe(words.length);
  expect(meta.wordsHash).toBe(sha(text(full)));
  expect(meta.contentHash).toBe(digest.digest('hex'));
  const { meta: compact, ...datasets } = pack;
  expect(pack.words).toHaveLength(5844);
  expect(compact.counts.words).toBe(pack.words.length);
  expect(compact.wordsHash).toBe('sa:' + sha(JSON.stringify(pack.words)));
  expect(compact.contentHash).toBe('sa:' + sha(JSON.stringify({ sourceHash: meta.contentHash, datasets })));
});

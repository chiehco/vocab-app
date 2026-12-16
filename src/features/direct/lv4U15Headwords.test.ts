import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import proof from '../../../docs/issue60/w1/lv4-u15-headwords.json';
import type { WordRecord } from '../../db/types';
import { practiceIds } from '../vocabulary/model';
import { unitsFor } from '../vocabulary/textbookCatalog';
import { groupWordIds } from './groupScope';
import { matchImportRows, selectedImportIds } from './groupImport';
import { beforeHeadwordsU15Text, beforeHeadwordsU16Text, beforeRelatedCardsPracticeIds, beforeSharedU21PracticeIds } from './lv4Published.testSupport';
import { templateGroup, unitItems } from './model';

const text = (path: string) => beforeHeadwordsU16Text(path, readFileSync(path, 'utf8').replaceAll('\r\n', '\n'));
const sha = (value: string) => createHash('sha256').update(value).digest('hex');
const full = 'public/data/v1/words.json';
const starter = 'public/data/v1/sa-pack.json';
const words: WordRecord[] = JSON.parse(text(full));
const pack = JSON.parse(text(starter));
const entries = [
  ['W006290', 'endless', 'adj.', '無窮盡的；不斷的', 'LI-LV4U15-V006', 162],
  ['W006456', 'countless', 'adj.', '數不盡的', 'LI-LV4U15-V007', 162],
  ['W006458', 'hopeless', 'adj.', '不抱希望的；絕望的', 'LI-LV4U15-V009', 162],
  ['W006459', 'repetitive', 'adj.', '（工作、動作等以乏味方式）重複的', 'LI-LV4U15-V025', 166],
  ['W006460', 'repeated', 'adj.', '重複的；屢次的', 'LI-LV4U15-V026', 166],
  ['W006461', 'divorced', 'adj.', '離婚的；脫離的', 'LI-LV4U15-V035', 169],
] as const;
const ids: string[] = entries.map(([id]) => id);

it('keeps six U15 headwords in source order and read-only', () => {
  expect(sha(text('scripts/sources/LV4Unit15.json'))).toBe(proof.sourceLfSha256);
  const rows = unitItems(15, 'LV4').filter(r => ids.includes(r.officialWordId ?? ''));
  expect(rows).toMatchObject(entries.map(([wordId, displayWord, sensePos, targetMeaningZh, learningItemId, sourcePage]) => ({
    learningItemId, displayWord, sourcePage, sensePos, targetMeaningZh, officialWordId: wordId, lexemeRef: wordId,
    sourceRole: wordId === 'W006290' ? 'main' : 'unnumbered_headword', officialSenseId: null, practiceMode: 'read_only', review: 'source_checked_text_only',
  })));
  expect(practiceIds(rows)).toEqual([]);
  expect(proof.links).toEqual(rows.map(r => ({
    learningItemId: r.learningItemId, sourcePage: r.sourcePage, word: r.displayWord, wordId: r.officialWordId,
  })));
});

it('preserves both U09 occurrences and the distinct U15 reading of endless', () => {
  expect(sha(text('scripts/sources/LV4Unit9.json'))).toBe(proof.originU09LfSha256);
  const prior = JSON.parse(text('src/features/direct/curriculumLV4Unit9.json'));
  const origins = prior.learningItems.filter((r: { displayWord: string }) => r.displayWord === 'endless');
  expect(origins).toMatchObject([
    { learningItemId: 'LI-LV4U09-V049', sourcePage: 91, targetMeaningZh: '不停的', officialWordId: null },
    { learningItemId: 'LI-LV4U09-V091', sourcePage: 97, targetMeaningZh: '無盡的', officialWordId: null },
  ]);
  expect(Object.keys(proof.files)).not.toContain('src/features/direct/curriculumLV4Unit9.json');
  expect(unitItems(9, 'LV4').filter(r => r.displayWord === 'endless')).toEqual([
    { ...origins[0], lexemeRef: 'W006290', officialWordId: 'W006290' },
    { ...origins[1], lexemeRef: 'W006290', officialWordId: 'W006290' },
  ]);
});

it('inserts all new cards without dropping, moving or duplicating prior members', () => {
  const latest = groupWordIds(templateGroup(15, 'LV4'));
  const group = beforeRelatedCardsPracticeIds(15, latest);
  const { beforeWordIds: prior, afterWordIds } = proof.practiceProjection;
  expect(prior).toHaveLength(82);
  const expected = [...prior];
  [5, 6, 8, 24, 25, 34].forEach((index, i) => expected.splice(index, 0, ids[i]));
  expect(group).toEqual(expected);
  expect(group).toEqual(afterWordIds);
  expect(unitsFor({ track: '7000', publisher: 'ivy', volume: 'LV4' }).find(u => u.unit === 15)!.wordIds).toEqual(latest);
  expect(beforeSharedU21PracticeIds(15, group)).toEqual(prior);
  for (const id of ids) expect(() => beforeSharedU21PracticeIds(15, group.filter(x => x !== id))).toThrow('unrecorded');
  expect(() => beforeSharedU21PracticeIds(15, [...group, ids[2]])).toThrow('unrecorded');
});

it('imports the new spellings independently and retains each LV4 draft exactly once', () => {
  const input = entries.map(([, word], i) => ({ word, meaning: '', row: i + 2 }));
  const prior = JSON.parse(beforeHeadwordsU15Text(starter, text(starter)));
  expect(matchImportRows(input, prior.words).map(m => m.status)).toEqual(ids.map(() => 'pending'));
  for (const list of [words, pack.words] as WordRecord[][]) {
    expect(selectedImportIds(matchImportRows(input, list), {})).toEqual({ ids, duplicates: 0 });
    for (const [wordId, word, pos, meaningZh] of entries) {
      if (word === 'endless') {
        expect(list.filter(w => w.wordId === wordId || w.wordVariants?.includes(word)))
          .toMatchObject([{ wordId, word, pos: 'adj.', meaningZh: '不停的', level: 'LV4', status: 'draft' }]);
        continue;
      }
      expect(list.filter(w => w.wordId === wordId || w.wordVariants?.includes(word)))
        .toMatchObject([{ wordId, word, pos, meaningZh, level: 'LV4', status: 'draft' }]);
    }
  }
});

it('authenticates all five payloads and restores the prior release', () => {
  for (const [path, spec] of Object.entries(proof.files)) {
    const current = text(path);
    expect(sha(current), path).toBe(spec.afterHash);
    expect(sha(beforeHeadwordsU15Text(path, current)), path).toBe(spec.beforeHash);
    expect(() => beforeHeadwordsU15Text(path, current + ' ')).toThrow('drift');
  }
});

it('matches full and starter metadata to their current records', () => {
  const meta = JSON.parse(text('public/data/v1/meta.json'));
  const digest = createHash('sha256');
  for (const name of ['words', 'senses', 'examples', 'relations', 'morphemes', 'notes', 'exam_priority', 'hooks', 'media']) {
    digest.update(text('public/data/v1/' + name + '.json'));
  }
  expect(words).toHaveLength(6170);
  expect(meta.counts.words).toBe(words.length);
  expect(meta.wordsHash).toBe(sha(text(full)));
  expect(meta.contentHash).toBe(digest.digest('hex'));
  const { meta: compact, ...datasets } = pack;
  expect(pack.words).toHaveLength(5881);
  expect(compact.counts.words).toBe(pack.words.length);
  expect(compact.wordsHash).toBe('sa:' + sha(JSON.stringify(pack.words)));
  expect(compact.contentHash).toBe('sa:' + sha(JSON.stringify({ sourceHash: meta.contentHash, datasets })));
});

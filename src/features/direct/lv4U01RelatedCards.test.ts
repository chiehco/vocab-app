import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import proof from '../../../docs/issue60/w1/lv4-u01-related-cards.json';
import type { WordRecord } from '../../db/types';
import { practiceIds } from '../vocabulary/model';
import { unitsFor } from '../vocabulary/textbookCatalog';
import { groupWordIds } from './groupScope';
import { matchImportRows, selectedImportIds } from './groupImport';
import { beforeCardsU01Text, beforeSharedU21PracticeIds } from './lv4Published.testSupport';
import { templateGroup, unitItems } from './model';

const text = (path: string) => readFileSync(path, 'utf8').replaceAll('\r\n', '\n');
const sha = (value: string) => createHash('sha256').update(value).digest('hex');
const full = 'public/data/v1/words.json';
const starter = 'public/data/v1/sa-pack.json';
const words: WordRecord[] = JSON.parse(text(full));
const pack = JSON.parse(text(starter));
const entries = [
  ['W006121', 'info', 'n.', 'information 的縮寫：消息；資料', 'LI-LV4U01-V050', 1, 'information'],
  ['W006122', 'illuminating', 'adj.', '有啟發性的', 'LI-LV4U01-V052', 1, 'informative'],
  ['W006123', 'inspiring', 'adj.', '激勵人心的', 'LI-LV4U01-V053', 1, 'informative'],
  ['W006124', 'frugality', 'n.', '節儉', 'LI-LV4U01-V054', 2, 'economy'],
  ['W006125', 'frugal', 'adj.', '節省的', 'LI-LV4U01-V055', 2, 'economical'],
  ['W006126', 'evidently', 'adv.', '明顯地', 'LI-LV4U01-V056', 3, 'evident'],
  ['W006127', 'established', 'adj.', '名聲穩固的', 'LI-LV4U01-V059', 3, 'establish'],
  ['W006128', 'excluding', 'prep.', '不包括（= exclusive of）', 'LI-LV4U01-V063', 3, 'including'],
  ['W006129', 'conducive', 'adj.', '有益的', 'LI-LV4U01-V071', 5, 'researcher'],
  ['W006130', 'mentally', 'adv.', '心理上', 'LI-LV4U01-V073', 6, 'physically'],
  ['W006131', 'laborer', 'n.', '勞動者', 'LI-LV4U01-V079', 7, 'labor'],
  ['W006132', 'toil', 'n./vi.', '辛苦工作；苦幹', 'LI-LV4U01-V081', 7, 'labor'],
  ['W006133', 'prolific', 'adj.', '多產的', 'LI-LV4U01-V092', 8, 'productive'],
  ['W006134', 'acquired', 'adj.', '後天習得的；後天獲得的', 'LI-LV4U01-V095', 8, 'acquire'],
  ['W006135', 'merely', 'adv.', '僅僅', 'LI-LV4U01-V096', 8, 'mere'],
  ['W006136', 'convincing', 'adj.', '使人信服的', 'LI-LV4U01-V097', 9, 'persuasive'],
] as const;
const ids: string[] = entries.map(([id]) => id);

it('links the exact U01 related entries without changing the textbook readings', () => {
  const source = text('scripts/sources/LV4Unit1.json');
  expect(sha(source)).toBe(proof.sourceLfSha256);
  const { related } = JSON.parse(source);
  const path = 'src/features/direct/curriculumLV4Unit1.json';
  const prior = JSON.parse(beforeCardsU01Text(path, text(path)));
  for (const [id, word, pos, meaning, key, page, parentWord] of entries) {
    expect(related.filter((r: { word: string }) => r.word === word)).toMatchObject([{
      word, sourcePage: page, sourcePos: pos, chapterMeaningsZh: meaning, parentWord, officialWordId: null,
    }]);
    const rows = prior.learningItems.filter((r: { learningItemId: string }) => r.learningItemId === key);
    expect(rows).toMatchObject([{
      displayWord: word, sourcePage: page, sensePos: pos, targetMeaningZh: meaning, chapterMeaningsZh: meaning,
      sourceRole: 'related', lexemeRef: word, officialWordId: null, officialSenseId: null,
      practiceMode: 'read_only', review: 'source_checked_text_only',
    }]);
    Object.assign(rows[0], { lexemeRef: id, officialWordId: id });
  }
  expect(JSON.parse(text(path))).toEqual(prior);
  const items = unitItems(1, 'LV4');
  expect(items.filter(r => r.sourceRole === 'related' && !r.officialWordId)).toHaveLength(0);
  expect(practiceIds(items)).toEqual([]);
  expect(proof.links).toEqual(entries.map(([wordId, word, , , learningItemId, sourcePage]) =>
    ({ wordId, word, learningItemId, sourcePage })));
});

it('preserves the 84 existing memberships and inserts the 16 additions in textbook order', () => {
  const group = groupWordIds(templateGroup(1, 'LV4'));
  const { beforeWordIds, afterWordIds } = proof.practiceProjection;
  expect(beforeWordIds).toHaveLength(84);
  const expected = [...beforeWordIds];
  [48, 49, 49, 49, 49, 49, 51, 54, 61, 62, 67, 68, 78, 80, 80, 80]
    .forEach((offset, i) => expected.splice(offset + i, 0, ids[i]));
  expect(group).toEqual(expected);
  expect(group).toEqual(afterWordIds);
  expect(new Set(group).size).toBe(100);
  expect(unitsFor({ track: '7000', publisher: 'ivy', volume: 'LV4' }).find(u => u.unit === 1)!.wordIds).toEqual(group);
  expect(beforeSharedU21PracticeIds(1, group)).toEqual(beforeWordIds);
  for (const id of ids) expect(() => beforeSharedU21PracticeIds(1, group.filter(x => x !== id))).toThrow('unrecorded');
  expect(() => beforeSharedU21PracticeIds(1, [...group, ids[0]])).toThrow('unrecorded');
});

it('keeps exactly one traced draft card in both dictionaries and resolves each import', () => {
  const input = entries.map(([, word], i) => ({ word, meaning: '', row: i + 2 }));
  const old = JSON.parse(beforeCardsU01Text(starter, text(starter)));
  expect(matchImportRows(input, old.words).map(m => m.status)).toEqual(ids.map(() => 'pending'));
  for (const list of [words, pack.words] as WordRecord[][]) {
    expect(selectedImportIds(matchImportRows(input, list), {})).toEqual({ ids, duplicates: 0 });
    for (const [wordId, word, pos, meaningZh, key] of entries) {
      expect(list.filter(w => w.wordId === wordId || w.wordVariants?.includes(word))).toMatchObject([{
        wordId, word, pos, meaningZh, wordVariants: [word], level: 'LV4', status: 'draft',
        sourceNote: expect.stringContaining(key),
      }]);
    }
  }
});

it('authenticates the five payloads and restores their exact predecessors', () => {
  for (const [path, spec] of Object.entries(proof.files)) {
    const current = text(path);
    expect(sha(current), path).toBe(spec.afterHash);
    expect(sha(beforeCardsU01Text(path, current)), path).toBe(spec.beforeHash);
    expect(() => beforeCardsU01Text(path, current + ' ')).toThrow('drift');
  }
});

it('matches full and starter metadata to their current records', () => {
  const meta = JSON.parse(text('public/data/v1/meta.json'));
  const digest = createHash('sha256');
  for (const name of ['words', 'senses', 'examples', 'relations', 'morphemes', 'notes', 'exam_priority', 'hooks', 'media']) {
    digest.update(text('public/data/v1/' + name + '.json'));
  }
  expect(words).toHaveLength(6188);
  expect(meta.counts.words).toBe(words.length);
  expect(meta.wordsHash).toBe(sha(text(full)));
  expect(meta.contentHash).toBe(digest.digest('hex'));
  const { meta: compact, ...datasets } = pack;
  expect(pack.words).toHaveLength(5899);
  expect(compact.counts.words).toBe(pack.words.length);
  expect(compact.wordsHash).toBe('sa:' + sha(JSON.stringify(pack.words)));
  expect(compact.contentHash).toBe('sa:' + sha(JSON.stringify({ sourceHash: meta.contentHash, datasets })));
});

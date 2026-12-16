import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WordRecord } from '../../db/types';
import proof from '../../../docs/issue60/w1/lv4-u19-supplements.json';
import { groupWordIds } from './groupScope';
import { matchImportRows, selectedImportIds } from './groupImport';
import { beforeLV3U03CardsText, beforeRelatedCardsPracticeIds, beforeSupplementsU19Text } from './lv4Published.testSupport';
import { templateGroup } from './model';

const text = (path: string) => beforeLV3U03CardsText(path, readFileSync(path, 'utf8').replaceAll('\r\n', '\n'));
const sha = (value: string) => createHash('sha256').update(value).digest('hex');
const full = 'public/data/v1/words.json';
const starter = 'public/data/v1/sa-pack.json';
const catalog = 'src/features/direct/wordCatalog.json';
const metaPath = 'public/data/v1/meta.json';
const lesson = 'src/features/direct/curriculumLV4Unit19.json';
const previous = (path: string) => JSON.parse(beforeSupplementsU19Text(path, text(path)));
const words: WordRecord[] = JSON.parse(text(full));
const pack = JSON.parse(text(starter));

const targets = [
  ['W006515', 'shameless', 'adj.', '無恥的', 210],
  ['W006516', 'amusing', 'adj.', '好笑的；有趣的', 211],
  ['W006517', 'telegram', 'n.', '電報訊息', 212],
  ['W006518', 'misleading', 'adj.', '誤導人的', 212],
  ['W006519', 'sledge', 'n.', '雪橇', 212],
  ['W006520', 'sleigh', 'n.', '大型敞篷雪橇', 212],
] as const;
const added = targets.map(([id]) => id) as string[];

it('changes only the two references on six illustrated vocabulary items', () => {
  expect(Object.keys(proof.files).sort()).toEqual([lesson, catalog, full, starter, metaPath].sort());
  const original = previous(lesson);
  const links = targets.map(([wordId, word, pos, zh, sourcePage]) => {
    const learningItemId = 'LI-LV4U19-' + word;
    const items = original.learningItems.filter((r: { learningItemId: string }) => r.learningItemId === learningItemId);
    expect(items).toHaveLength(1);
    const [item] = items;
    expect(item).toMatchObject({
      displayWord: word, sourcePage, sensePos: pos, targetMeaningZh: zh,
      lexemeRef: 'SUPP-LV4U19-' + word, officialWordId: null, officialSenseId: null,
      kind: 'vocabulary', cardEligible: true, practiceMode: 'target_word_cloze', review: 'content_reviewed',
      approval: { artApproval: 'approved', pairApproval: 'approved' },
    });
    const image = readFileSync('public/' + item.illustration.path);
    expect(createHash('sha256').update(image).digest('hex')).toBe(proof.webpSha256[word]);
    Object.assign(item, { lexemeRef: wordId, officialWordId: wordId });
    return { sourcePage, learningItemId, word, wordId };
  });
  expect(proof.links).toEqual(links);
  expect(JSON.parse(text(lesson))).toEqual(original);
});

it('adds the same six draft records to both pools and preserves every other row', () => {
  const oldPack = previous(starter);
  const input = targets.map(([, word], i) => ({ word, meaning: '', row: i + 2 }));
  expect(words).toHaveLength(6574);
  expect(pack.words).toHaveLength(6286);
  const entries = targets.map(([wordId, word, pos, meaningZh]) => ({
    wordId, word, pos, meaningZh, level: 'LV4', wordVariants: [word], status: 'draft',
  }));
  const index = JSON.parse(text(catalog)) as WordRecord[];
  expect(index.filter(w => added.includes(w.wordId))).toEqual(entries.map(({ wordId, word }) => ({ wordId, word, variants: [word] })));
  for (const [pool, prior] of [[words, previous(full)], [pack.words, oldPack.words]] as [WordRecord[], WordRecord[]][]) {
    expect(pool.filter(w => added.includes(w.wordId))).toMatchObject(entries);
    expect(JSON.stringify(pool.filter(w => !added.includes(w.wordId)))).toBe(JSON.stringify(prior));
    expect(matchImportRows(input, prior).map(m => m.status)).toEqual(input.map(() => 'pending'));
    expect(selectedImportIds(matchImportRows(input, pool), {})).toEqual({ ids: added, duplicates: 0 });
  }
  expect(words.filter(w => added.includes(w.wordId))).toEqual(pack.words.filter((w: WordRecord) => added.includes(w.wordId)));
  expect(JSON.stringify({ ...pack, meta: oldPack.meta, words: oldPack.words })).toBe(JSON.stringify(oldPack));
});

it('adds one seat per word in textbook order while retaining all forty old seats', () => {
  const ids = groupWordIds(templateGroup(19, 'LV4'));
  const prior = beforeRelatedCardsPracticeIds(19, ids);
  expect(prior).toHaveLength(40);
  expect(prior).toContain('W006514');
  const expected = [...prior];
  [27, 29, 32, 33, 33, 33].forEach((offset, i) => expected.splice(offset + i, 0, added[i]));
  expect(ids).toEqual(expected);
  expect(() => beforeRelatedCardsPracticeIds(19, prior)).toThrow('unrecorded');
  expect(() => beforeRelatedCardsPracticeIds(19, [...ids, added[0]])).toThrow('unrecorded');
});

it('matches the saved starter and full dictionary hashes to their exact payloads', () => {
  const source = JSON.parse(text(metaPath));
  expect(source.counts.words).toBe(words.length);
  expect(source.wordsHash).toBe(sha(text(full)));
  const files = ['words', 'senses', 'examples', 'relations', 'morphemes', 'notes', 'exam_priority', 'hooks', 'media'];
  expect(sha(files.map(f => text('public/data/v1/' + f + '.json')).join(''))).toBe(source.contentHash);
  const { meta, ...datasets } = pack;
  expect(meta.counts.words).toBe(pack.words.length);
  expect(meta.wordsHash).toBe('sa:' + sha(JSON.stringify(pack.words)));
  expect(meta.contentHash).toBe('sa:' + sha(JSON.stringify({ sourceHash: source.contentHash, datasets })));
});

for (const [path, spec] of Object.entries(proof.files)) {
  it('authenticates and restores ' + path, () => {
    const raw = text(path);
    expect(sha(raw)).toBe(spec.afterHash);
    const prior = beforeSupplementsU19Text(path, raw);
    expect(sha(prior)).toBe(spec.beforeHash);
    expect(beforeSupplementsU19Text(path, prior)).toBe(prior);
    expect(() => beforeSupplementsU19Text(path, raw + ' ')).toThrow('complete file drift');
  });
}

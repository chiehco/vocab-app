import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WordRecord } from '../../db/types';
import proof from '../../../docs/issue60/w1/lv4-u05-notwithstanding.json';
import { groupWordIds } from './groupScope';
import { matchImportRows, selectedImportIds } from './groupImport';
import { beforeSupplementsU19Text, beforeNotwithstandingPracticeIds, beforeNotwithstandingText } from './lv4Published.testSupport';
import { templateGroup, unitItems } from './model';

const text = (path: string) => beforeSupplementsU19Text(path, readFileSync(path, 'utf8').replaceAll('\r\n', '\n'));
const sha = (value: string) => createHash('sha256').update(value).digest('hex');
const full = 'public/data/v1/words.json';
const starter = 'public/data/v1/sa-pack.json';
const catalog = 'src/features/direct/wordCatalog.json';
const metaPath = 'public/data/v1/meta.json';
const lesson = 'src/features/direct/curriculumLV4Unit5.json';
const previous = (path: string) => JSON.parse(beforeNotwithstandingText(path, text(path)));
const id = 'W006096';
const word = 'notwithstanding';
const itemId = 'LI-LV4U05-V133';
const words: WordRecord[] = JSON.parse(text(full));
const pack = JSON.parse(text(starter));

it('matches both printed readings and shares the LV3 card after the U03 link', () => {
  for (const [source, page, digest] of [
    ['LV3Unit3', 26, proof.originLfSha256], ['LV4Unit5', 53, proof.sourceLfSha256],
  ] as const) {
    const raw = text('scripts/sources/' + source + '.json');
    expect(sha(raw)).toBe(digest);
    expect(JSON.parse(raw).related.filter((r: { word: string }) => r.word === word)).toMatchObject([{
      sourcePage: page, sourcePos: 'prep.', chapterMeaningsZh: '儘管', officialWordId: null,
    }]);
  }
  expect(unitItems(3, 'LV3').filter(r => r.displayWord === word)).toMatchObject([{
    sourcePage: 26, sensePos: 'prep.', targetMeaningZh: '儘管', officialWordId: id,
  }]);
  expect(Object.keys(proof.files).sort()).toEqual([lesson, catalog, full, starter, metaPath].sort());
  const original = previous(lesson);
  const item = original.learningItems.find((r: { learningItemId: string }) => r.learningItemId === itemId);
  expect(item).toMatchObject({
    sourcePage: 53, displayWord: word, lexemeRef: word, officialWordId: null, officialSenseId: null,
    sourceRole: 'related', sensePos: 'prep.', chapterMeaningsZh: '儘管', targetMeaningZh: '儘管',
    practiceMode: 'read_only', review: 'source_checked_text_only',
  });
  Object.assign(item, { lexemeRef: id, officialWordId: id });
  expect(JSON.parse(text(lesson))).toEqual(original);
  expect(proof.links).toEqual([{ sourcePage: 53, learningItemId: itemId, word, wordId: id }]);
});

it('adds exactly one LV3 card at its own ID in both dictionaries and the lookup catalog', () => {
  expect(words).toHaveLength(6568);
  expect(pack.words).toHaveLength(6280);
  const input = [{ word, meaning: '', row: 2 }];
  const oldPack = previous(starter);
  for (const [pool, prior] of [[words, previous(full)], [pack.words, oldPack.words]] as [WordRecord[], WordRecord[]][]) {
    expect(pool.filter(w => w.wordId === id || w.wordVariants?.includes(word))).toMatchObject([{
      wordId: id, word, wordVariants: [word], meaningZh: '儘管', pos: 'prep.', level: 'LV3', status: 'reviewed',
    }]);
    expect(JSON.stringify(pool.filter(w => w.wordId !== id))).toBe(JSON.stringify(prior));
    expect(matchImportRows(input, prior).map(m => m.status)).toEqual(['pending']);
    expect(selectedImportIds(matchImportRows(input, pool), {})).toEqual({ ids: [id], duplicates: 0 });
  }
  expect(words.find(w => w.wordId === id)).toEqual(pack.words.find((w: WordRecord) => w.wordId === id));
  expect(JSON.stringify({ ...pack, meta: oldPack.meta, words: oldPack.words })).toBe(JSON.stringify(oldPack));
  expect(JSON.parse(text(catalog)).filter((w: WordRecord) => w.wordId === id)).toEqual([{ wordId: id, word, variants: [word] }]);
});

it('inserts one textbook seat without changing the preceding adjective or plural links', () => {
  const ids = groupWordIds(templateGroup(5, 'LV4'));
  const prior = beforeNotwithstandingPracticeIds(5, ids);
  expect(prior).toHaveLength(133);
  expect(prior).not.toContain(id);
  expect(prior).toContain('W006136');
  expect(prior).toContain('W003148');
  expect(ids).toEqual([...prior.slice(0, 132), id, ...prior.slice(132)]);
  expect(() => beforeNotwithstandingPracticeIds(5, prior)).toThrow('unrecorded');
  expect(() => beforeNotwithstandingPracticeIds(5, [...ids, id])).toThrow('unrecorded');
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
    const prior = beforeNotwithstandingText(path, raw);
    expect(sha(prior)).toBe(spec.beforeHash);
    expect(beforeNotwithstandingText(path, prior)).toBe(prior);
    expect(() => beforeNotwithstandingText(path, raw + ' ')).toThrow('complete file drift');
  });
}

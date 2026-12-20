import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WordRecord } from '../../db/types';
import proof from '../../../docs/issue60/w1/lv3-u03-remaining-cards.json';
import source from '../../../scripts/sources/LV3Unit3.json';
import { groupWordIds } from './groupScope';
import { matchImportRows, selectedImportIds } from './groupImport';
import { beforeLV3U03CardsText } from './lv4Published.testSupport';
import { templateGroup, unitItems } from './model';

const text = (path: string) => readFileSync(path, 'utf8').replaceAll('\r\n', '\n');
const sha = (value: string) => createHash('sha256').update(value).digest('hex');
const full = 'public/data/v1/words.json';
const starter = 'public/data/v1/sa-pack.json';
const catalog = 'src/features/direct/wordCatalog.json';
const metaPath = 'public/data/v1/meta.json';
const lesson = 'src/features/direct/curriculumLV3Unit3.json';
const previous = (path: string) => JSON.parse(beforeLV3U03CardsText(path, text(path)));
const words: WordRecord[] = JSON.parse(text(full));
const pack = JSON.parse(text(starter));
const added = proof.links.map(r => r.wordId);

it('uses the printed order and links one main word and seventeen related words only', () => {
  expect(sha(text('scripts/sources/LV3Unit3.json'))).toBe(proof.sourceLfSha256);
  expect(proof.photos).toHaveLength(9);
  for (const { page, sha256 } of proof.photos) {
    expect(source.photos.filter(p => p.page === page).map(p => p.sha256.toLowerCase())).toEqual([sha256]);
  }
  expect(added).toEqual(Array.from({ length: 20 }, (_, i) => 'W00' + (6094 + i))
    .filter(id => !['W006096', 'W006099'].includes(id)));
  const prior = previous(lesson);
  const printed = [...source.headwords, ...source.related];
  for (const { learningItemId, sourcePage, word, wordId } of proof.links) {
    const role = word === 'lifestyle' ? 'main' : 'related';
    const rows = printed.filter(r => r.learningItemId === learningItemId);
    expect(rows).toMatchObject([{ word, sourcePage, role, officialWordId: null }]);
    expect(proof.photos.some(p => p.page === sourcePage)).toBe(true);
    const { chapterMeaningsZh, sourcePos } = rows[0];
    const items = prior.learningItems.filter((r: { learningItemId: string }) => r.learningItemId === learningItemId);
    expect(items).toMatchObject([{
      displayWord: word, sourcePage, sourceRole: role, chapterMeaningsZh, targetMeaningZh: chapterMeaningsZh,
      lexemeRef: word, officialWordId: null, officialSenseId: null, sensePos: sourcePos,
      review: 'source_checked_text_only', practiceMode: 'read_only',
    }]);
    expect(words.filter(w => w.wordId === wordId || w.wordVariants?.includes(word))).toMatchObject([{
      wordId, word, wordVariants: [word], meaningZh: chapterMeaningsZh,
      pos: sourcePos === 'a.' ? 'adj.' : sourcePos, level: 'LV3', status: 'reviewed',
    }]);
    Object.assign(items[0], { lexemeRef: wordId, officialWordId: wordId });
  }
  expect(JSON.parse(text(lesson))).toEqual(prior);
  expect(unitItems(3, 'LV3')).toEqual(prior.learningItems);
});

it('preserves all 98 earlier seats and resolves all 116 vocabulary items exactly once', () => {
  const { beforeWordIds, afterWordIds } = proof.practiceProjection;
  const ids = groupWordIds(templateGroup(3, 'LV3'));
  expect(ids).toHaveLength(116);
  expect(ids).toEqual(afterWordIds);
  expect(ids).toEqual(unitItems(3, 'LV3').filter(row => row.kind === 'vocabulary').map(row => row.officialWordId));
  expect(beforeWordIds).toHaveLength(98);
  expect(ids.filter(id => !added.includes(id))).toEqual(beforeWordIds);
  expect(previous(lesson).learningItems.map((r: { officialWordId: string | null }) => r.officialWordId).filter(Boolean))
    .toEqual(beforeWordIds);
});

it('imports all 18 new cards in either dictionary and leaves every earlier card intact', () => {
  expect(Object.keys(proof.files).sort()).toEqual([lesson, catalog, full, starter, metaPath].sort());
  expect(words).toHaveLength(6592);
  expect(pack.words).toHaveLength(6304);
  const input = proof.links.map(({ word }, i) => ({ word, meaning: '', row: i + 2 }));
  const index = JSON.parse(text(catalog)) as { wordId: string }[];
  expect(index.filter(w => added.includes(w.wordId))).toEqual(proof.links.map(({ wordId, word }) => ({ wordId, word, variants: [word] })));
  const oldPack = previous(starter);
  for (const [pool, prior] of [[words, previous(full)], [pack.words, oldPack.words]] as [WordRecord[], WordRecord[]][]) {
    expect(pool.filter(w => added.includes(w.wordId))).toEqual(words.filter(w => added.includes(w.wordId)));
    expect(JSON.stringify(pool.filter(w => !added.includes(w.wordId)))).toBe(JSON.stringify(prior));
    expect(selectedImportIds(matchImportRows(input, pool), {})).toEqual({ ids: added, duplicates: 0 });
  }
  expect(JSON.stringify({ ...pack, meta: oldPack.meta, words: oldPack.words })).toBe(JSON.stringify(oldPack));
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
    const prior = beforeLV3U03CardsText(path, raw);
    expect(sha(prior)).toBe(spec.beforeHash);
    expect(beforeLV3U03CardsText(path, prior)).toBe(prior);
    expect(() => beforeLV3U03CardsText(path, raw + ' ')).toThrow('complete file drift');
  });
}

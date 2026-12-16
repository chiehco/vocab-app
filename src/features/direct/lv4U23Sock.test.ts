import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import proof from '../../../docs/issue60/w1/lv4-u23-reuse.json';
import source from '../../../scripts/sources/LV4Unit23.json';
import type { WordRecord } from '../../db/types';
import { groupWordIds } from './groupScope';
import { matchImportRows, selectedImportIds } from './groupImport';
import { beforeNotwithstandingText, beforeReuseU23PracticeIds, beforeReuseU23Text } from './lv4Published.testSupport';
import { templateGroup, unitItems } from './model';

const text = (path: string) => beforeNotwithstandingText(path, readFileSync(path, 'utf8').replaceAll('\r\n', '\n'));
const sha = (value: string) => createHash('sha256').update(value).digest('hex');
const lesson = 'src/features/direct/curriculumLV4Unit23.json';
const starter = 'public/data/v1/sa-pack.json';
const pack = JSON.parse(text(starter));
const words: WordRecord[] = JSON.parse(text('public/data/v1/words.json'));
const id = 'W001818';
const itemId = 'LI-LV4U23-V099';

it('links only the printed sock beside stocking on page 253', () => {
  expect(sha(text('scripts/sources/LV4Unit23.json'))).toBe(proof.sourceLfSha256);
  expect(source.related.filter(r => r.word === 'sock')).toMatchObject([{
    sourcePage: 253, parentWord: 'stocking', sourcePos: 'n.', chapterMeaningsZh: '短襪', officialWordId: null,
  }]);
  const original = JSON.parse(beforeReuseU23Text(lesson, text(lesson)));
  const row = original.learningItems.find((i: { learningItemId: string }) => i.learningItemId === itemId);
  expect(row).toMatchObject({
    displayWord: 'sock', sourceRole: 'related', sourcePage: 253, sensePos: 'n.', targetMeaningZh: '短襪',
    chapterMeaningsZh: '短襪', practiceMode: 'read_only', review: 'source_checked_text_only',
    lexemeRef: 'sock', officialWordId: null, officialSenseId: null,
  });
  Object.assign(row, { lexemeRef: id, officialWordId: id });
  expect(JSON.parse(text(lesson))).toEqual(original);
  expect(unitItems(23, 'LV4').filter(i => i.officialWordId === id)).toMatchObject([row]);
  expect(proof.links).toEqual([{ sourcePage: 253, learningItemId: itemId, word: 'sock', wordId: id }]);
});

it('adds one seat between the two existing neighbours without moving any other member', () => {
  const ids = groupWordIds(templateGroup(23, 'LV4'));
  const prior = beforeReuseU23PracticeIds(ids);
  expect(prior).toHaveLength(115);
  expect(prior).not.toContain(id);
  expect(ids.slice(96, 99)).toEqual(['W006589', id, 'W001796']);
  expect(ids).toEqual([...prior.slice(0, 97), id, ...prior.slice(97)]);
  expect(() => beforeReuseU23PracticeIds(prior)).toThrow('unrecorded');
  expect(() => beforeReuseU23PracticeIds([...ids, id])).toThrow('unrecorded');
});

it('resolves both spellings to the existing LV2 record, independently of stocking', () => {
  const input = ['sock', 'socks', 'stocking'].map((word, i) => ({ word, meaning: '', row: i + 2 }));
  const prior = JSON.parse(beforeReuseU23Text(starter, text(starter)));
  expect(matchImportRows(input, prior.words).slice(0, 2).map(m => m.status)).toEqual(['pending', 'pending']);
  const record = words.find(w => w.wordId === id);
  expect(record).toMatchObject({ word: 'sock(s)', level: 'LV2', pos: 'n.', status: 'reviewed', wordVariants: ['sock', 'socks'] });
  for (const list of [words, pack.words] as WordRecord[][]) {
    expect(list.filter(w => w.wordId === id || w.wordVariants?.some(v => v === 'sock' || v === 'socks'))).toEqual([record]);
    expect(selectedImportIds(matchImportRows(input, list), {})).toEqual({ ids: [id, 'W003923'], duplicates: 1 });
  }
});

it('promotes the original card and only its four supporting records into the starter', () => {
  const prior = JSON.parse(beforeReuseU23Text(starter, text(starter)));
  expect(words).toHaveLength(6567);
  expect(prior.words).toHaveLength(6278);
  expect(pack.words).toHaveLength(6279);
  const restored = { ...pack, meta: prior.meta };
  for (const [table, file, key, expected] of [
    ['words', 'words', 'wordId', [id]],
    ['examples', 'examples', 'exampleId', ['EX40f2c251', 'EXb3c2ae4b']],
    ['notes', 'notes', 'noteId', ['NX60747db7']],
    ['examPriorities', 'exam_priority', 'wordId', [id]],
  ] as const) {
    const forSock = (r: { word: string }) => r.word === 'sock(s)';
    const rows = JSON.parse(text('public/data/v1/' + file + '.json')).filter(forSock);
    expect(rows.map((r: Record<string, string>) => r[key])).toEqual(expected);
    expect(pack[table].filter(forSock)).toEqual(rows);
    restored[table] = pack[table].filter((r: { word: string }) => !forSock(r));
    expect(pack.meta.counts[table === 'examPriorities' ? 'examPriority' : table]).toBe(pack[table].length);
  }
  expect(JSON.stringify(restored)).toBe(JSON.stringify(prior));
  expect(pack.meta.wordsHash).toBe('sa:' + sha(JSON.stringify(pack.words)));
  const { meta, ...datasets } = pack;
  const sourceHash = JSON.parse(text('public/data/v1/meta.json')).contentHash;
  expect(meta.contentHash).toBe('sa:' + sha(JSON.stringify({ sourceHash, datasets })));
});

it.each([lesson, starter] as const)('authenticates both sides of the sock update for %s', path => {
  const raw = text(path);
  const spec = proof.files[path];
  expect(sha(raw)).toBe(spec.afterHash);
  const prior = beforeReuseU23Text(path, raw);
  expect(sha(prior)).toBe(spec.beforeHash);
  expect(beforeReuseU23Text(path, prior)).toBe(prior);
  expect(() => beforeReuseU23Text(path, raw + ' ')).toThrow('complete file drift');
});

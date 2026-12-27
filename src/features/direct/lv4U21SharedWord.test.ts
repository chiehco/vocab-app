import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import proof from '../../../docs/issue60/w1/lv4-u21-shared-word.json';
import { beforeWitchMeaningText, beforeAvengeU23Text, beforePage228PracticeIds, beforeRelatedCardsPracticeIds, beforeSharedU21PracticeIds, beforeSharedU21Text } from './lv4Published.testSupport';
import { groupWordIds } from './groupScope';
import { templateGroup, unitItems } from './model';
import { practiceIds } from '../vocabulary/model';
import { unitsFor } from '../vocabulary/textbookCatalog';
import type { WordRecord } from '../../db/types';

const text = (path: string) => beforeAvengeU23Text(path, readFileSync(path, 'utf8').replaceAll('\r\n', '\n'));
const hash = (value: string) => createHash('sha256').update(value).digest('hex');
const path = 'public/data/v1/sa-pack.json';
const { beforeWordIds, afterWordIds } = proof.practiceProjection;

it('preserves the two page 225 items and maps only their dictionary references', () => {
  expect(hash(text('scripts/sources/LV4Unit21.json'))).toBe(proof.sourceLfSha256);
  const rows = unitItems('TEXTBOOK-LV4-U21').filter(row => row.officialWordId === 'W004001');
  expect(rows.map(row => [row.learningItemId, row.displayWord, row.targetMeaningZh])).toEqual([
    ['LI-LV4U21-V004', 'witch', '女巫'], ['LI-LV4U21-V005', 'wizard', '男巫'],
  ]);
  for (const row of rows) {
    expect(row).toMatchObject({ sourcePage: 225, lexemeRef: 'W004001', practiceMode: 'read_only',
      officialSenseId: null, review: 'source_checked_text_only' });
    expect(groupWordIds({ itemIds: [row.learningItemId] })).toEqual(['W004001']);
  }
  expect(practiceIds(rows)).toEqual([]);
});

it('inserts one card in both ordered unit lists and rejects unregistered changes', () => {
  const group = groupWordIds(templateGroup(21, 'LV4'));
  const unit = unitsFor({ track: '7000', publisher: 'ivy', volume: 'LV4' }).find(u => u.unit === 21)!;
  expect(beforeWordIds).toHaveLength(76);
  const sharedGroup = beforePage228PracticeIds(beforeRelatedCardsPracticeIds(21, group));
  expect(sharedGroup).toEqual([...beforeWordIds.slice(0, 3), 'W004001', ...beforeWordIds.slice(3)]);
  expect(sharedGroup).toEqual(afterWordIds);
  expect(unit.wordIds).toEqual(group);
  expect(beforeSharedU21PracticeIds(21, group)).toEqual(beforeWordIds);
  expect(beforeSharedU21PracticeIds(21, beforeWordIds)).toEqual(beforeWordIds);
  expect(() => beforeSharedU21PracticeIds(21, [...group, 'W004001'])).toThrow('unrecorded');
  expect(() => beforeSharedU21PracticeIds(21, [...group].reverse())).toThrow('unrecorded');
});

it('authenticates both live files and their exact predecessors', () => {
  for (const [file, spec] of Object.entries(proof.files)) {
    const current = beforeWitchMeaningText(file, text(file));
    expect(hash(current)).toBe(spec.afterHash);
    const previous = beforeSharedU21Text(file, current);
    expect(hash(previous)).toBe(spec.beforeHash);
    expect(beforeSharedU21Text(file, previous)).toBe(previous);
    expect(() => beforeSharedU21Text(file, current + ' ')).toThrow('drift');
  }
});

it('ships the existing draft dictionary record once with no extra starter datasets', () => {
  const dictionary: WordRecord[] = JSON.parse(text('public/data/v1/words.json'));
  const record = dictionary.find(word => word.wordId === 'W004001')!;
  expect(record).toMatchObject({ word: 'witch/wizard', wordVariants: ['witch', 'wizard'], status: 'draft' });
  const current = text(path);
  const pack = JSON.parse(current);
  const prior = JSON.parse(beforeSharedU21Text(path, current));
  expect(pack.words.filter((word: WordRecord) => word.wordId === record.wordId)).toEqual([record]);
  expect(pack.meta.counts.words).toBe(prior.meta.counts.words + 1);
  expect(pack.words.length).toBe(pack.meta.counts.words);
  expect(pack.meta.wordsHash).toBe('sa:' + hash(JSON.stringify(pack.words)));
  const { meta, ...datasets } = pack;
  const sourceHash = JSON.parse(text('public/data/v1/meta.json')).contentHash;
  expect(meta.contentHash).toBe('sa:' + hash(JSON.stringify({ sourceHash, datasets })));
  pack.words = pack.words.filter((word: WordRecord) => word.wordId !== record.wordId);
  pack.meta = prior.meta;
  expect(hash(JSON.stringify(pack))).toBe(hash(JSON.stringify(prior)));
});

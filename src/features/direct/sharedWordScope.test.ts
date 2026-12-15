import 'fake-indexeddb/auto';
import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { recordQuizAnswer } from '../../checkin/recordActivity';
import { contentDb } from '../../db/contentDb';
import { progressDb } from '../../db/progressDb';
import type { WordRecord } from '../../db/types';
import { isExactFillAnswer } from '../../quiz/fillAnswer';
import { buildTodayQueue } from '../../srs/queue';
import { isArenaWordEligible } from '../arena/spellBarrage';
import lv3 from './curriculumUnit2.json';
import lv4 from './curriculumLV4Unit21.json';
import { matchImportRows, parseImportRows, selectedImportIds } from './groupImport';
import { groupWordIds, resolveGroupWords } from './groupScope';

// #60 W1 counterfactual only. Copy four rows before groupScope builds its index.
// Neither the curriculum nor the installed starter is required to adopt this mapping.
const { sharedId, itemIds } = vi.hoisted(() => ({
  sharedId: 'W004001',
  itemIds: ['LI-LV3U02-witch', 'LI-LV3U02-wizard', 'LI-LV4U21-V004', 'LI-LV4U21-V005'],
}));
vi.mock('./model', async () => {
  const { default: unit2 } = await import('./curriculumUnit2.json');
  const { default: unit21 } = await import('./curriculumLV4Unit21.json');
  const learningItems = [...unit2.learningItems, ...unit21.learningItems]
    .filter(item => itemIds.includes(item.learningItemId))
    .map(item => ({ ...item, officialWordId: sharedId }));
  return { learningItems };
});

const words: WordRecord[] = JSON.parse(readFileSync('public/data/v1/words.json', 'utf8'));
const shared = words.find(row => row.wordId === sharedId)!;
const control = words.find(row => row.wordId === 'W000002')!;
const installed = [control, shared];
const variants = ['witch', 'wizard'];

it('resolves four source items to zero cards without the shared record and one with it', () => {
  const source = [...lv3.learningItems, ...lv4.learningItems];
  expect(itemIds.map(id => source.find(item => item.learningItemId === id)?.displayWord))
    .toEqual([...variants, ...variants]);
  for (const id of itemIds) expect(groupWordIds({ itemIds: [id] })).toEqual([sharedId]);
  const group = { itemIds, wordIds: [control.wordId] };
  expect(resolveGroupWords(group, [control])).toEqual([control]);
  expect(resolveGroupWords(group, installed)).toEqual([shared, control]);
});

it('recognizes both imports but selects only one distinct ID', () => {
  const rows = parseImportRows([['英文單字'], ...variants.map(word => [word])]);
  const pending = matchImportRows(rows, [control]);
  expect(pending.map(row => row.status)).toEqual(['pending', 'pending']);
  expect(selectedImportIds(pending, {})).toEqual({ ids: [], duplicates: 0 });
  const ready = matchImportRows(rows, installed);
  expect(ready.map(row => row.status)).toEqual(['matched', 'matched']);
  expect(selectedImportIds(ready, {})).toEqual({ ids: [sharedId], duplicates: 1 });
});

it('keeps the LV3 answer keys distinct and excludes the slash label from spelling battles', () => {
  expect(shared.word).toBe('witch/wizard');
  expect(isArenaWordEligible(shared)).toBe(false);
  for (const target of variants) {
    const answer = lv3.learningItems.find(item => item.learningItemId === 'LI-LV3U02-' + target)?.originalExample?.answer;
    expect(variants.filter(input => isExactFillAnswer(input, answer))).toEqual([target]);
    expect(isExactFillAnswer(target, shared.word)).toBe(false);
  }
});

it('shares quiz evidence and one pending review between separately selected unit items', async ({ onTestFinished }) => {
  onTestFinished(async () => {
    await progressDb.delete();
    await contentDb.delete();
  });
  await contentDb.words.bulkAdd(installed);
  const scoped = (id: string) => resolveGroupWords({ itemIds: [id] }, installed).map(row => row.word);
  const witch = scoped('LI-LV3U02-witch');
  const wizard = scoped('LI-LV4U21-V005');
  const fresh = await buildTodayQueue(undefined, witch);
  expect(fresh.map(item => [item.wordRecord.word, item.isNew])).toEqual([[shared.word, true]]);
  await recordQuizAnswer(fresh[0].wordRecord.word, false, 'quiz-w2m', 'first', true);
  const pending = await buildTodayQueue(undefined, wizard);
  expect(pending.map(item => [item.wordRecord.word, item.isPractice])).toEqual([[shared.word, true]]);
  await recordQuizAnswer(pending[0].wordRecord.word, true, 'quiz-w2m', 'second', true);
  expect(await progressDb.cardStates.toArray()).toMatchObject([{ word: shared.word, practicePending: true }]);
  expect(await progressDb.quizStats.toArray()).toMatchObject([{ word: shared.word, timesAsked: 2, timesCorrect: 1 }]);
  expect(await progressDb.reviewLogs.count()).toBe(2);
});

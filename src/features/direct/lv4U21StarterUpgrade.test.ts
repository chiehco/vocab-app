import 'fake-indexeddb/auto';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { gradeFlashcard } from '../../checkin/recordActivity';
import { contentDb } from '../../db/contentDb';
import { progressDb } from '../../db/progressDb';
import { ensureContentAvailable, updateDictionaryContent } from '../../db/seed';
import type { WordRecord } from '../../db/types';
import { beforeRelatedCardsPracticeIds } from './lv4Published.testSupport';
import { practiceIds } from '../vocabulary/model';
import { groupWordIds, resolveGroupWords } from './groupScope';
import { learningItems, templateGroup, type CustomGroup } from './model';
import { getOrCreateTemplateGroup, saveGroup } from './store';
import unit from './curriculumLV4Unit21.json';

// Simulate the two links in the test module only. Keep the published unit and DB fixtures intact.
const { sharedId, targets } = vi.hoisted(() => ({
  sharedId: 'W004001',
  targets: ['LI-LV4U21-V004', 'LI-LV4U21-V005'],
}));
vi.mock('./model', async importOriginal => {
  const model = await importOriginal<typeof import('./model')>();
  return {
    ...model,
    learningItems: model.learningItems.map(row => targets.includes(row.learningItemId)
      ? { ...row, officialWordId: sharedId, lexemeRef: sharedId } : row),
  };
});

// Unit-sized starter fixtures keep the upgrade path independent of the full dictionary size.
const priorIds = [...new Set(unit.learningItems.flatMap(row =>
  row.officialWordId && row.officialWordId !== sharedId ? [row.officialWordId] : []))];
const nextIds = [...priorIds.slice(0, 3), sharedId, ...priorIds.slice(3)];
const dictionary: WordRecord[] = JSON.parse(readFileSync('public/data/v1/words.json', 'utf8'));
function starter(ids: string[]) {
  const words = dictionary.filter(word => ids.includes(word.wordId));
  return {
    meta: { schemaVersion: 2, generatedAt: '2026-12-15T00:00:00Z', counts: { words: ids.length },
      wordsHash: 'sa:words-' + ids.length, contentHash: 'sa:unit-' + ids.length },
    words, senses: [], examples: [], relations: [], morphemes: [], notes: [], examPriorities: [], media: [],
  };
}
const prior = starter(priorIds);
const next = starter(nextIds);

function serve(pack: typeof prior) {
  const fetch = vi.fn(async (url: string) => {
    if (!url.split('?')[0].endsWith('/sa-pack.json')) throw new Error('unexpected full dictionary request');
    return new Response(JSON.stringify(pack));
  });
  vi.stubGlobal('fetch', fetch);
  return fetch;
}
async function installedIds(group: CustomGroup) {
  return resolveGroupWords(group, await contentDb.words.toArray()).map(word => word.wordId);
}
const progress = () => Promise.all(progressDb.tables.map(table => table.toArray()));

beforeEach(async () => {
  await Promise.all([contentDb.open(), progressDb.open()]);
});
afterEach(async () => {
  vi.unstubAllGlobals();
  await Promise.all([contentDb.delete(), progressDb.delete()]);
});

it('installs one shared dictionary card in unit order while both items stay read-only', async () => {
  const group = templateGroup(21, 'LV4');
  const mapped = learningItems.filter(item => targets.includes(item.learningItemId));
  expect(mapped.map(row => [row.displayWord, row.lexemeRef, row.practiceMode])).toEqual([
    ['witch', sharedId, 'read_only'], ['wizard', sharedId, 'read_only'],
  ]);
  expect(practiceIds(mapped)).toEqual([]);
  for (const id of targets) expect(groupWordIds({ itemIds: [id] })).toEqual([sharedId]);
  // Keep the original 76 IDs and their order pinned. Page 228 adds one word
  // on each side of broke, independently of the shared witch/wizard card.
  // Authenticate the current order, then undo later U21 links for this checkpoint only.
  const page228Ids = beforeRelatedCardsPracticeIds(21, nextIds).filter(id => id !== sharedId);
  const original = page228Ids.filter(id => id !== 'W006521' && id !== 'W006522');
  expect(original).toHaveLength(76);
  expect(createHash('sha256').update(JSON.stringify(original)).digest('hex'))
    .toBe('01aba71b9f99c55fa2dc685d40c13976b7bb66a426a7eea0c14448c64bafe835');
  expect(page228Ids).toEqual([
    ...original.slice(0, 14), 'W006521', 'W003113', 'W006522', ...original.slice(15),
  ]);
  expect(nextIds).toHaveLength(priorIds.length + 1);
  expect(groupWordIds(group)).toEqual(nextIds);
  const fetch = serve(next);
  await ensureContentAvailable();
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(await installedIds(group)).toEqual(nextIds);
  expect(await contentDb.words.get(sharedId)).toMatchObject({ word: 'witch/wizard' });
  expect(await progressDb.cardStates.count()).toBe(0);
});

it('keeps a saved group and SRS history through failed update, retry, and offline reopen', async () => {
  serve(prior);
  await ensureContentAvailable();
  const group = { ...templateGroup(21, 'LV4'), name: 'Saved unit' };
  await saveGroup(group);
  expect(await installedIds(group)).toEqual(priorIds);
  const first = await contentDb.words.get(priorIds[0]);
  await gradeFlashcard(first!.word, 2, 'retained', true);
  const saved = await progress();
  const broken = { ...next, words: next.words.filter(row => row.wordId !== sharedId) };
  serve(broken);
  await expect(updateDictionaryContent()).rejects.toThrow('資料筆數不符');
  expect(await installedIds(group)).toEqual(priorIds);
  expect(await progress()).toEqual(saved);

  serve(next);
  await expect(updateDictionaryContent()).resolves.toMatchObject({ status: 'updated', scope: 'starter' });
  await expect(updateDictionaryContent()).resolves.toMatchObject({ status: 'current', scope: 'starter' });
  expect(await installedIds(group)).toEqual(nextIds);
  expect(await progress()).toEqual(saved);

  contentDb.close();
  progressDb.close();
  const offline = vi.fn().mockRejectedValue(new Error('offline'));
  vi.stubGlobal('fetch', offline);
  await Promise.all([contentDb.open(), progressDb.open()]);
  await ensureContentAvailable();
  expect(offline).not.toHaveBeenCalled();
  const reopened = await getOrCreateTemplateGroup(21, 'LV4');
  expect(reopened).toMatchObject({ added: false, group: { id: group.id, name: group.name } });
  expect(await installedIds(reopened.group)).toEqual(nextIds);
  expect(await progress()).toEqual(saved);
});

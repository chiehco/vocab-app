import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WordRecord } from '../../db/types';
import proof from '../../../docs/issue60/w1/lv3-existing-card-links.json';
import { beforeLV4PublishedText } from './lv4Published.testSupport';
import { groupWordIds } from './groupScope';
import { templateGroup, unitItems } from './model';

const text = (path: string) => readFileSync(path, 'utf8').replaceAll('\r\n', '\n');
const sha = (s: string) => createHash('sha256').update(s).digest('hex');
const full: WordRecord[] = JSON.parse(text('public/data/v1/words.json'));
const starter: WordRecord[] = JSON.parse(text('public/data/v1/sa-pack.json')).words;

// Exact dictionary labels where the textbook retains a usage note, lists
// the two parts of speech in reverse order, or quotes only one listed sense.
const cardReadings = new Map([
  ['W006121', { pos: 'n.', meaning: 'information 的縮寫：消息；資料' }],
  ['W006543', { pos: 'a.', meaning: '粗俗的；下流的' }],
  ['W006399', { pos: 'n.', meaning: '人類' }],
  ['W006389', { pos: 'n.', meaning: '紗；紗線' }],
  ['W006422', { pos: 'vi./n.', meaning: '閒聊' }],
  ['W006224', { pos: 'n.', meaning: '拔河比賽' }],
]);

for (const unit of new Set(proof.links.map(link => link.unit))) {
  it('LV3 U' + unit + ' uses existing cards without changing either source reading', () => {
    const links = proof.links.filter(link => link.unit === unit);
    const added = new Set(links.map(link => link.wordId));
    expect(added.size).toBe(links.length);
    const path = 'src/features/direct/curriculumLV3Unit' + unit + '.json';
    const current = text(path);
    const prior = beforeLV4PublishedText(path, current);
    const spec = proof.files[path as keyof typeof proof.files];
    expect(sha(current)).toBe(spec.afterHash);
    expect(sha(prior)).toBe(spec.beforeHash);
    expect(beforeLV4PublishedText(path, prior)).toBe(prior);
    expect(() => beforeLV4PublishedText(path, current + ' ')).toThrow('complete file drift');
    const previous = JSON.parse(prior);
    const priorIds = new Set<string>(previous.learningItems.map((r: { officialWordId: string | null }) => r.officialWordId).filter(Boolean));
    const ids = groupWordIds(templateGroup(unit, 'LV3'));
    for (const { page, item, word, wordId, pos, meaning, sourceSha256, photoSha256, lv4Unit, lv4Page } of links) {
      const raw = text('scripts/sources/LV3Unit' + unit + '.json');
      expect(sha(raw)).toBe(sourceSha256);
      const source = JSON.parse(raw);
      expect(source.photos).toContainEqual(expect.objectContaining({ sourcePage: page, sha256: photoSha256 }));
      expect([...source.headwords, ...source.related].filter(r => r.word === word)).toMatchObject([{
        word, sourcePage: page, officialWordId: null,
      }]);
      const card = cardReadings.get(wordId) ?? { pos, meaning };
      if (wordId === 'W006121') {
        expect([word, pos, meaning]).toEqual(['info', 'n.', '消息；資料（information 的縮寫）']);
        expect(source.related).toContainEqual(expect.objectContaining({ word, role: 'abbreviation', printedLabel: '縮寫' }));
      } else {
        if (wordId === 'W006543') {
          expect([word, pos, card.pos]).toEqual(['vulgar', 'adj.', 'a.']);
          expect(source.related).toContainEqual(expect.objectContaining({ word, role: 'starred_supplement', printedLabel: '*' }));
        } else {
          expect(pos.split('/').sort()).toEqual(card.pos.split('/').sort());
        }
        expect(card.meaning.split('；')).toContain(meaning.split('（')[0]);
      }
      const origin = JSON.parse(text('scripts/sources/LV4Unit' + lv4Unit + '.json'));
      expect(origin.related).toContainEqual(expect.objectContaining({
        word, sourcePage: lv4Page, sourcePos: card.pos, chapterMeaningsZh: card.meaning,
      }));
      expect(unitItems(lv4Unit, 'LV4').filter(r => r.displayWord === word)).toMatchObject([{
        sourcePage: lv4Page, officialWordId: wordId,
      }]);
      for (const pool of [full, starter]) {
        expect(pool.filter(w => w.wordId === wordId || w.wordVariants?.includes(word))).toMatchObject([{
          wordId, word, level: 'LV4', pos: card.pos, meaningZh: card.meaning, status: 'draft',
        }]);
      }
      const rows = previous.learningItems.filter((r: { learningItemId: string }) => r.learningItemId === item);
      expect(rows).toMatchObject([{
        displayWord: word, sourcePage: page, sensePos: pos, chapterMeaningsZh: meaning, targetMeaningZh: meaning,
        lexemeRef: word, officialWordId: null, officialSenseId: null,
        practiceMode: 'read_only', review: 'source_checked_text_only',
      }]);
      expect(priorIds.has(wordId)).toBe(false);
      Object.assign(rows[0], { lexemeRef: wordId, officialWordId: wordId });
      expect(groupWordIds({ itemIds: [item] })).toEqual([wordId]);
      expect(ids.filter(id => id === wordId)).toHaveLength(1);
    }
    expect(JSON.stringify(previous, null, 2) + '\n').toBe(current);
    expect(unitItems(unit, 'LV3')).toEqual(previous.learningItems);
    expect(ids.filter(id => !added.has(id))).toEqual([...priorIds]);
  });
}

import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WordRecord } from '../../db/types';
import { groupWordIds } from './groupScope';
import { matchImportRows, selectedImportIds } from './groupImport';
import { beforeNotwithstandingPracticeIds, beforeNotwithstandingText, beforeSharedAdjectivePracticeIds, beforeSharedAdjectiveText } from './lv4Published.testSupport';
import { templateGroup, unitItems } from './model';

const text = (path: string) => readFileSync(path, 'utf8').replaceAll('\r\n', '\n');
const sha = (input: string) => createHash('sha256').update(input).digest('hex');
const full: WordRecord[] = JSON.parse(text('public/data/v1/words.json'));
const starter: WordRecord[] = JSON.parse(text('public/data/v1/sa-pack.json')).words;

for (const [unit, origin, word, id, itemId, page, parentWord, gloss, dictionaryGloss, priorSize, offset] of [
  [5, 1, 'convincing', 'W006136', 'LI-LV4U05-V065', 45, 'convinced', '令人信服的', '使人信服的', 132, 64],
  [12, 9, 'virtuous', 'W006304', 'LI-LV4U12-V142', 135, 'noble', '道德高尚的', '有品德的；清高的', 140, 139],
  [13, 4, 'devoted', 'W006177', 'LI-LV4U13-V069', 140, 'loyal', '忠誠的', '忠實的', 133, 68],
] as const) {
  const path = 'src/features/direct/curriculumLV4Unit' + unit + '.json';
  const proof = JSON.parse(text('docs/issue60/w1/lv4-u' + String(unit).padStart(2, '0') + '-shared-adjective.json'));
  it('preserves the printed readings in both units for ' + word, () => {
    const source = text('scripts/sources/LV4Unit' + unit + '.json');
    expect(sha(source)).toBe(proof.sourceLfSha256);
    expect(sha(text('scripts/sources/LV4Unit' + origin + '.json'))).toBe(proof.originLfSha256);
    expect(JSON.parse(source).related.filter((r: { word: string }) => r.word === word)).toMatchObject([{
      sourcePage: page, parentWord, sourcePos: 'adj.', chapterMeaningsZh: gloss, officialWordId: null,
    }]);
    const raw = beforeNotwithstandingText(path, text(path));
    const prior = beforeSharedAdjectiveText(path, raw);
    expect(sha(raw)).toBe(proof.files[path].afterHash);
    expect(sha(prior)).toBe(proof.files[path].beforeHash);
    expect(() => beforeSharedAdjectiveText(path, raw + ' ')).toThrow('complete file drift');
    const previous = JSON.parse(prior);
    const row = previous.learningItems.find((r: { learningItemId: string }) => r.learningItemId === itemId);
    expect(row).toMatchObject({
      displayWord: word, sourcePage: page, sourceRole: 'related', sensePos: 'adj.', lexemeRef: word,
      chapterMeaningsZh: gloss, targetMeaningZh: gloss, officialWordId: null, officialSenseId: null,
      practiceMode: 'read_only', review: 'source_checked_text_only',
    });
    Object.assign(row, { lexemeRef: id, officialWordId: id });
    expect(JSON.parse(raw)).toEqual(previous);
    expect(unitItems(unit, 'LV4').filter(r => r.officialWordId === id)).toMatchObject([row]);
    expect(unitItems(origin, 'LV4').filter(r => r.officialWordId === id)).toMatchObject([{
      displayWord: word, chapterMeaningsZh: dictionaryGloss, sensePos: 'adj.',
    }]);
    expect(proof.links).toEqual([{ sourcePage: page, learningItemId: itemId, word, wordId: id }]);
  });

  it('uses a single original card and one new group membership for ' + word, () => {
    const ids = beforeNotwithstandingPracticeIds(unit, groupWordIds(templateGroup(unit, 'LV4')));
    const prior = beforeSharedAdjectivePracticeIds(unit, ids);
    expect(prior).toHaveLength(priorSize);
    expect(prior).not.toContain(id);
    expect(ids).toEqual([...prior.slice(0, offset), id, ...prior.slice(offset)]);
    expect(() => beforeSharedAdjectivePracticeIds(unit, prior)).toThrow('unrecorded');
    expect(() => beforeSharedAdjectivePracticeIds(unit, [...ids, id])).toThrow('unrecorded');
    expect(groupWordIds(templateGroup(origin, 'LV4')).filter(x => x === id)).toHaveLength(1);
    for (const pool of [full, starter]) {
      expect(pool.filter(w => w.wordId === id || w.wordVariants?.includes(word))).toMatchObject([{
        wordId: id, word, wordVariants: [word], meaningZh: dictionaryGloss, pos: 'adj.', status: 'draft',
      }]);
      const matches = matchImportRows([{ word, meaning: '', row: 2 }], pool);
      expect(selectedImportIds(matches, {})).toEqual({ ids: [id], duplicates: 0 });
    }
  });
}

it('does not assign the loyalty card to the commitment reading of devoted in U06', () => {
  expect(unitItems(6, 'LV4').filter(r => r.displayWord === 'devoted')).toMatchObject([{
    officialWordId: null, lexemeRef: 'devoted', chapterMeaningsZh: '致力的', sourcePage: 59,
  }]);
});

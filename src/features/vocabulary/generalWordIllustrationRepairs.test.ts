
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import words from '../../../public/data/v1/words.json';
import { resolveWordImageClue } from '../../quiz/imageClue';
import { getWordBeastAsset } from '../wordbeast/wordBeastAssets';
import {
  approvedCurriculumIllustration,
  approvedCurriculumItem,
  approvedWordIllustration,
} from './approvedCurriculum';
import repairs from './generalWordIllustrationRepairs.json';

it('serves each approved repair by its exact word and keeps its picture and bilingual caption together', () => {
  const wordsById = new Map(words.map(word => [word.wordId, word.word]));
  expect(new Set(repairs.map(card => card.officialWordId)).size).toBe(repairs.length);

  for (const { officialWordId, aliases, illustration } of repairs) {
    const word = wordsById.get(officialWordId);
    expect(word, officialWordId).toBeDefined();
    expect(aliases, officialWordId).toContain(word!.toLowerCase());
    expect(approvedWordIllustration(word!, officialWordId), officialWordId).toEqual(illustration);
    const src = getWordBeastAsset(officialWordId, word!);
    expect(src, officialWordId).toContain(illustration.path + '?v=');
    expect(approvedCurriculumIllustration(word!, src!), officialWordId).toEqual(illustration);
    expect(resolveWordImageClue(word!, src!, '舊圖說'), officialWordId)
      .toEqual(resolveWordImageClue(word!, null, illustration.captionZh));
    expect(approvedCurriculumIllustration('wrong-word', src!), officialWordId).toBeUndefined();

    const bytes = readFileSync('public/' + illustration.path);
    const hash = createHash('sha256').update(bytes).digest('hex');
    expect(illustration.path, officialWordId).toContain(`/${officialWordId}-${hash.slice(0, 12)}.webp`);
  }
});

it('continues to resolve the independently approved enormous illustration in its curriculum card', () => {
  const lesson = approvedCurriculumItem('LI-LV4U04-V041');
  expect(lesson?.officialWordId).toBe('W003358');
  expect(lesson?.displayWord).toBe('enormous');
  expect(lesson?.imageQuizAllowed).toBe(false);
  expect(lesson?.illustration.path).toContain('U04-40-enormous-fa345f78d910.webp');
  expect(approvedCurriculumIllustration('enormous', '/' + lesson!.illustration.path))
    .toMatchObject({ path: lesson!.illustration.path, captionEn: 'They look up at the enormous tree.' });
  expect(approvedWordIllustration('enormous', 'W003358')?.path)
    .not.toBe(lesson!.illustration.path);
});

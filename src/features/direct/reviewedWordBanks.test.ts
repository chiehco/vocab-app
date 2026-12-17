import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import unit12 from './curriculumLV3Unit12.json';
import library from './reviewedWordBanks/lv3u12-library-volunteers.json';
import radio from './reviewedWordBanks/lv3u12-school-radio-exam.json';
import { selectReviewedWordBank, type ReviewedWordBankStage } from './wordBankAdmission';
import { beginSemiGuidedPassage, chooseSemiGuidedWord, classifySemiGuidedWord,
  semiGuidedWordBankView, startSemiGuidedWordBank, submitSemiGuidedWordBank } from './wordBankClassification';
import { finishWordBankAttempt, setWordBankChoice, startWordBankAttempt, wordBankView,
  type WordBankContent } from './wordBankView';

const sha = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const LIBRARY = { fixtureId: 'W3-LV3U12-library-volunteers-01',
  sha256: 'c5b91a7a65fe1299124ac06e9e9e3a960034abca70c0fb327a2b681203fb8bfa' };
const RADIO = { fixtureId: 'W3-LV3U12-school-radio-exam-01',
  sha256: '37ef187bac0cc8b24df11b25283139343a163e5314717e447e8bf7b7d406666d' };

async function admitted(entry: typeof LIBRARY, stage: ReviewedWordBankStage) {
  const result = await selectReviewedWordBank({ ...entry, stage });
  if (!result) throw new Error(`${entry.fixtureId} ${stage} was not admitted`);
  return result.content as WordBankContent;
}

describe('LV3 U12 reviewed word banks', () => {
  // Digests of the owner-approved #62 files at a8fe303, without the two fields changed on admission.
  it.each([
    [library, '4c7d525dc447e84318fb763ccd6be417640632b31594f4015f30dc4623f1e991'],
    [radio, 'b0920384d17a597e10abd616c32df8a17bcf4a3d61a6685fc3542927d511f489'],
  ])('keeps the approved text unchanged ($0.fixtureId)', (file, approved) => {
    const text: Record<string, unknown> = { ...file };
    delete text.status;
    delete text.validationScope;
    expect(sha(text)).toBe(approved);
  });

  it('maps every option to a current LV3 U12 learning item', () => {
    const items = new Map(unit12.learningItems.map(item => [item.learningItemId, item]));
    for (const option of [...library.options, ...radio.options]) {
      expect(option.sourceLearningItemIds).not.toHaveLength(0);
      for (const id of option.sourceLearningItemIds) {
        expect(items.get(id)).toMatchObject({ displayWord: option.id, officialWordId: option.wordId });
      }
    }
  });

  it.each([[LIBRARY, 'guided', 5], [RADIO, 'exam', 10]] as const)(
    'plays and scores $0.fixtureId in $1', async (entry, stage, total) => {
      const content = await admitted(entry, stage);
      let attempt = startWordBankAttempt(content, stage);
      expect(JSON.stringify(wordBankView(attempt))).not.toContain('正解');
      for (const blank of content.blanks) attempt = setWordBankChoice(attempt, blank.index, blank.answer);
      expect(wordBankView(finishWordBankAttempt(attempt)).score).toMatchObject({ correct: total });
    });

  it('plays the library passage in semi_guided after sorting parts of speech', async () => {
    const content = await admitted(LIBRARY, 'semi_guided');
    const pos: Record<string, 'n.' | 'v.' | 'adj.'> = { operation: 'n.', assist: 'v.', assistant: 'n.',
      reliable: 'adj.', hesitation: 'n.', rely: 'v.', assistance: 'n.', hesitate: 'v.' };
    let attempt = startSemiGuidedWordBank(content);
    for (const item of attempt.classifications) attempt = classifySemiGuidedWord(attempt, item.id, pos[item.id]);
    attempt = beginSemiGuidedPassage(attempt);
    for (const blank of content.blanks) attempt = chooseSemiGuidedWord(attempt, blank.index, blank.answer);
    const view = semiGuidedWordBankView(submitSemiGuidedWordBank(attempt));
    expect(view.passage.score?.correct).toBe(5);
    expect(view.classifications.every(item => item.correct)).toBe(true);
  });

  it('refuses stages and digests that were not reviewed', async () => {
    expect(await selectReviewedWordBank({ ...LIBRARY, stage: 'exam' })).toBeNull();
    expect(await selectReviewedWordBank({ ...RADIO, stage: 'guided' })).toBeNull();
    expect(await selectReviewedWordBank({ ...RADIO, stage: 'semi_guided' })).toBeNull();
    expect(await selectReviewedWordBank({ ...LIBRARY, sha256: RADIO.sha256, stage: 'guided' })).toBeNull();
  });
});

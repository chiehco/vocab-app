import { describe, expect, it } from 'vitest';
import { buildContextCandidate } from './optionContextCandidate';

const variant = { questionId: 'CLOZE-test~P1', baseQuestionId: 'CLOZE-test', learningItemId: 'LI-test' };
const q = {
  questionId: 'CHOICE-CLOZE-test~P1', sourceType: 'practice_context_choice',
  stem: 'She felt _____.', answer: 'B', sentenceEn: 'She felt tired.', sentenceZh: '她覺得疲倦。',
  answerForms: ['tired'], options: ['kind', 'tired', 'tiring', 'large'].map((text, i) =>
    ({ id: 'ABCD'[i], text, rationaleZh: `old ${text}` })),
};
const c = {
  questionId: q.questionId, baseQuestionId: 'CHOICE-CLOZE-test', learningItemId: 'LI-test',
  expected: { stem: q.stem, sentenceEn: q.sentenceEn, sentenceZh: q.sentenceZh,
    answerText: 'tired', answerForms: ['tired'], optionTexts: q.options.map(o => o.text) },
  options: q.options.map(o => ({ text: o.text, correct: o.id === q.answer,
    expectedOldRationaleZh: o.rationaleZh, rationaleZh: `new ${o.text} ${q.sentenceZh}` })),
};
const build = (question = q, sourceVariant = variant, candidate = c) =>
  buildContextCandidate(question, sourceVariant, candidate, 'synthetic-test-only', true);

describe('whole-question context candidate guard', () => {
  it('is disabled by default and maps all four options without mutation when enabled', () => {
    const before = JSON.stringify([q, variant, c]);
    expect(buildContextCandidate(q, variant, c, 'synthetic-test-only')).toBeUndefined();
    expect(buildContextCandidate(q, variant, c, '', true)).toBeUndefined();
    expect(build()?.options).toEqual(Object.fromEntries(c.options.map(o => [o.text, o.rationaleZh])));
    expect(JSON.stringify([q, variant, c])).toBe(before);
  });
  it('matches text rather than option order or letter', () => {
    const options = [...q.options].reverse().map((o, i) => ({ ...o, id: `new-${i}` }));
    expect(build({ ...q, options, answer: options.find(o => o.text === 'tired')!.id })).toEqual(build());
  });
  it('rejects the whole record on question or source drift', () => {
    for (const patch of [ { questionId: 'other' }, { sourceType: 'original_target_word_choice' },
      { stem: 'changed' }, { sentenceEn: 'changed' }, { sentenceZh: 'changed' },
      { answer: 'A' }, { answerForms: ['tired', 'sleepy'] }, { options: q.options.slice(1) },
      { options: q.options.map((o, i) => i === 0 ? { ...o, id: 'B' } : o) },
      { options: q.options.map((o, i) => i === 0 ? { ...o, text: 'tired' } : o) },
      { options: q.options.map((o, i) => i === 0 ? { ...o, rationaleZh: 'changed' } : o) },
    ]) expect(build({ ...q, ...patch })).toBeUndefined();
    for (const patch of [{ questionId: 'other' }, { baseQuestionId: 'other' }, { learningItemId: 'other' }])
      expect(build(q, { ...variant, ...patch })).toBeUndefined();
  });
  it('rejects malformed candidate options including normalized duplicates', () => {
    for (const options of [c.options.slice(1),
      c.options.map((o, i) => i === 0 ? { ...o, correct: true } : o),
      c.options.map((o, i) => i === 0 ? { ...o, rationaleZh: ' ' } : o),
      c.options.map((o, i) => i === 1 ? { ...o, rationaleZh: 'no translation' } : o),
      c.options.map((o, i) => i === 0 ? { ...o, text: 'tired' } : o),
    ]) expect(build(q, variant, { ...c, options })).toBeUndefined();
    const collisionQ = { ...q, options: q.options.map((o, i) => i === 0 ? { ...o, text: 'ＴＩＲＥＤ' } : o) };
    const collisionC = { ...c, expected: { ...c.expected, optionTexts: collisionQ.options.map(o => o.text) },
      options: c.options.map((o, i) => i === 0 ? { ...o, text: 'ＴＩＲＥＤ' } : o) };
    expect(build(collisionQ, variant, collisionC)).toBeUndefined();
  });
});

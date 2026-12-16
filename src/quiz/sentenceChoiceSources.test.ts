import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import forms from '../../docs/issue60/w2/lv5u18-word-form.fixture.json';
import confusables from '../../docs/issue60/w2/lv6u25-confusables.fixture.json';
import { openSentenceChoicePreview } from './sentenceChoicePreview';

// Test-only copies of the exact texts selected in #89, comment 7739693341.
// Keep the original draft status. These checks grant no practice eligibility.
const sets = [
  {
    // #60, comment 7430353947, JSON code block without its surrounding newlines.
    fixture: forms, name: 'lv5u18-word-form', count: 3,
    sha256: '350325f84be47e86a49cc613e9f401785e24d2bdde83edcf71da5e3f1538773e',
  },
  {
    // 1db88196cf08f4d4d542b934cf6bfc8082fab53c, same path, including final LF.
    fixture: confusables, name: 'lv6u25-confusables', count: 4,
    sha256: 'f932e25d60ba403b60fcd66478a31cb089cba5e56dbf16357c8872a6089bbff1',
  },
];

function readLF(path: string) {
  return readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
}

describe.each(sets)('$name sentence choice preview', ({ fixture, name, count, sha256 }) => {
  const pin = readLF(`docs/issue60/w2/${name}.fixture.json`);
  const path = `src/features/direct/curriculum${fixture.level}Unit${fixture.unit}.json`;
  const text = readLF(path);
  const blob = createHash('sha1').update(`blob ${Buffer.byteLength(text)}\0`).update(text).digest('hex');

  it('pins the selected revision and maps every option to a single source entry', () => {
    expect(createHash('sha256').update(pin).digest('hex')).toBe(sha256);
    expect(JSON.parse(pin)).toEqual(fixture);
    expect(fixture.source).toMatchObject({ path, blob });
    expect(fixture.questions).toHaveLength(count);
    const items: Record<string, unknown>[] = JSON.parse(text).learningItems;
    for (const question of fixture.questions) {
      expect(question.options).toHaveLength(4);
      for (const option of question.options) {
        const matches = items.filter(item => item.learningItemId === option.learningItemId);
        expect(matches, option.learningItemId).toHaveLength(1);
        expect(matches[0]).toMatchObject({
          kind: 'vocabulary', displayWord: option.word, sensePos: option.pos,
          officialWordId: option.officialWordId, officialSenseId: option.officialSenseId,
          review: option.sourceReview, practiceMode: 'read_only',
          ...('meaningZh' in option ? { targetMeaningZh: option.meaningZh } : {}),
        });
      }
    }
  });

  it('rejects changed bytes or a different curriculum revision', () => {
    expect(openSentenceChoicePreview(pin + ' ', pin, blob)).toBeNull();
    expect(openSentenceChoicePreview(pin, pin, '0'.repeat(40))).toBeNull();
  });

  it('keeps keys hidden, grades each possible first choice and preserves all rationales', () => {
    const initial = fixture.questions.map(({ id, stem, options }) => ({
      id, stem, options: options.map(({ id, word }) => ({ id, word })),
    }));
    for (const [i, q] of fixture.questions.entries()) {
      for (const choice of q.options) {
        const preview = openSentenceChoicePreview(pin, pin, blob)!;
        expect(preview.view()).toStrictEqual(initial);
        expect(preview.submit(q.id, choice.id)).toBe(true);
        const after = preview.view();
        expect(after[i].feedback).toEqual({
          selected: choice.id, answer: q.answer, correct: choice.id === q.answer,
          options: q.options.map(o => ({
            id: o.id, word: o.word, pos: o.pos, rationaleZh: o.rationaleZh, correct: o.id === q.answer,
            ...('meaningZh' in o ? { meaningZh: o.meaningZh } : {}),
          })),
        });
        expect(after.filter((_, j) => j !== i)).toStrictEqual(initial.filter((_, j) => j !== i));
        expect(preview.submit(q.id, choice.id === 'A' ? 'B' : 'A')).toBe(false);
        expect(preview.view()).toStrictEqual(after);
      }
    }
  });
});

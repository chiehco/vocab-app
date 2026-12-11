import { describe, expect, it } from 'vitest';
import { openUnitClozePreview } from './unitClozePreview';

function draft(nested = false) {
  return {
    id: 'test-only',
    status: 'draft_source_review_required',
    kind: 'unit_passage_cloze',
    passage: '{{1}} {{2}} {{3}} {{4}} {{5}}',
    questions: Array.from({ length: 5 }, (_, index) => ({
      id: 'q' + index, blank: index + 1, answer: 'B',
      options: ['A', 'B', 'C', 'D'].map(letter => ({
        id: letter,
        ...(nested ? { source: { word: letter + index } } : { word: letter + index }),
        rationaleZh: 'test ' + letter,
      })),
    })),
  };
}

describe('unit cloze draft preview', () => {
  for (const nested of [false, true]) {
    it('isolates selections, hides feedback and locks after submission (' + nested + ')', () => {
      const source = draft(nested);
      const attempt = openUnitClozePreview(source);
      if (!attempt) throw Error('expected a valid preview');
      expect(attempt.result()).toBeNull();
      expect(attempt.submit()).toBe(false);
      expect(attempt.view().questions[0].options[0]).toEqual({ id: 'A', word: 'A0' });
      expect(attempt.view().questions[0]).not.toHaveProperty('answer');
      expect(attempt.select('q0', 'A')).toBe(true);
      expect(attempt.select('q1', 'A')).toBe(true);
      expect(attempt.select('q0', 'B')).toBe(true);
      expect(attempt.clear('q1')).toBe(true);
      expect(attempt.select('q0', 'Z')).toBe(false);
      expect(attempt.select('missing', 'B')).toBe(false);
      expect(attempt.submit()).toBe(false);
      for (let i = 1; i < 5; i++) expect(attempt.select('q' + i, i === 4 ? 'C' : 'B')).toBe(true);
      source.questions[0].answer = 'A';
      source.questions[0].options[0].rationaleZh = 'mutated';
      const view = attempt.view();
      view.questions[0].options[0].word = 'mutated';
      expect(attempt.view().questions[0].options[0].word).toBe('A0');
      expect(attempt.submit()).toBe(true);
      const result = attempt.result();
      expect(result).toMatchObject({ correct: 4, total: 5 });
      expect(result?.questions[0].options[0]).toMatchObject({ rationaleZh: 'test A', correct: false });
      if (!result) throw Error('expected result');
      result.questions[0].options[0].rationaleZh = 'mutated';
      expect(attempt.result()?.questions[0].options[0].rationaleZh).toBe('test A');
      expect(attempt.select('q4', 'B')).toBe(false);
      expect(attempt.clear('q0')).toBe(false);
      expect(attempt.submit()).toBe(false);
      expect(openUnitClozePreview(draft(nested))?.view().answered).toBe(0);
    });
  }
  it('rejects invalid or non-draft data without opening a preview', () => {
    const valid = draft();
    const duplicate = draft();
    duplicate.questions[1].id = duplicate.questions[0].id;
    const invalidAnswer = draft();
    invalidAnswer.questions[0].answer = 'Z';
    const blankReason = draft();
    blankReason.questions[0].options[0].rationaleZh = ' ';
    const malformed = draft(true);
    malformed.questions[0].options[0] = { id: 'A', source: { word: ' ' }, rationaleZh: 'test A' };
    for (const value of [null, [], {}, { ...valid, status: 'approved' },
      { ...valid, passage: valid.passage + ' {{x}}' }, { ...valid, questions: [null] },
      duplicate, invalidAnswer, blankReason, malformed]) {
      expect(openUnitClozePreview(value)).toBeNull();
    }
  });
});

it('rejects equivalent visible words and ambiguous source shapes', () => {
  for (const nested of [false, true]) {
    expect(openUnitClozePreview(draft(nested))).not.toBeNull();
    for (let index = 0; index < 5; index++) {
      const wide = draft(nested);
      const wideWord = 'Ａ' + String.fromCharCode(0xff10 + index);
      wide.questions[index].options[1] = {
        id: 'B', rationaleZh: 'test B',
        ...(nested ? { source: { word: wideWord } } : { word: wideWord }),
      };
      expect(openUnitClozePreview(wide)).toBeNull();
      for (const alternate of ['B' + index, 'different']) {
        const dual = draft(nested);
        dual.questions[index].options[1] = {
          id: 'B', rationaleZh: 'test B',
          word: nested ? alternate : 'B' + index,
          source: { word: nested ? 'B' + index : alternate },
        };
        expect(openUnitClozePreview(dual)).toBeNull();
      }
    }
  }
});

it('rejects display-equivalent internal whitespace without changing distinct phrases', () => {
  for (const nested of [false, true]) {
    for (let index = 0; index < 5; index++) {
      for (const phrase of ['ice  cream', 'ice\tcream', 'ice\ncream', 'ice\u00a0 cream', 'ice creams']) {
        const value = draft(nested);
        value.questions[index].options[0] = {
          id: 'A', rationaleZh: 'test A',
          ...(nested ? { source: { word: 'ice cream' } } : { word: 'ice cream' }),
        };
        value.questions[index].options[1] = {
          id: 'B', rationaleZh: 'test B',
          ...(nested ? { source: { word: phrase } } : { word: phrase }),
        };
        const attempt = openUnitClozePreview(value);
        if (phrase === 'ice creams') {
          expect(attempt?.view().questions[index].options.slice(0, 2)).toEqual([
            { id: 'A', word: 'ice cream' }, { id: 'B', word: 'ice creams' },
          ]);
        } else {
          expect(attempt).toBeNull();
        }
      }
    }
  }
});

it('rejects invisible formatting in English option words', () => {
  const characters = ['\u200b', '\u200c', '\u200d', '\u2060', '\u00ad',
    '\u034f', '\u202e', '\u2066', '\ufe0f', '\ufeff'];
  for (const nested of [false, true]) {
    expect(openUnitClozePreview(draft(nested))).not.toBeNull();
    for (let index = 0; index < 5; index++) {
      for (const character of characters) {
        for (const word of ['A' + index + character, character, 'B' + index + character]) {
          const value = draft(nested);
          value.questions[index].options[1] = {
            id: 'B', rationaleZh: 'test B',
            ...(nested ? { source: { word } } : { word }),
          };
          expect(openUnitClozePreview(value)).toBeNull();
        }
      }
    }
  }
});

it('requires visible rationale text without rewriting it', () => {
  const invisible = ['\u200b', '\u200c', '\u2060', '\u00ad', '\u034f',
    '\ufe0f', '\u0000', '\u001f', '\u200b \t \u2060'];
  for (const nested of [false, true]) {
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 4; j++) {
        for (const reason of invisible) {
          const value = draft(nested);
          value.questions[i].options[j].rationaleZh = reason;
          expect(openUnitClozePreview(value)).toBeNull();
        }
        const value = draft(nested);
        const reason = ' \u200b 有實質解析 \u2060 ';
        value.questions[i].options[j].rationaleZh = reason;
        const attempt = openUnitClozePreview(value);
        if (!attempt) throw Error('expected visible rationale');
        for (const q of value.questions) expect(attempt.select(q.id, q.answer)).toBe(true);
        expect(attempt.submit()).toBe(true);
        expect(attempt.result()?.questions[i].options[j].rationaleZh).toBe(reason);
      }
    }
  }
});

it('rejects non-whitespace control codes in both English option formats', () => {
  const controls = Array.from({ length: 160 }, (_, i) => String.fromCharCode(i))
    .filter(c => /\p{Cc}/u.test(c) && !/\s/u.test(c) && !/\p{Default_Ignorable_Code_Point}/u.test(c));
  expect(controls).toHaveLength(60);
  for (const nested of [false, true]) {
    for (const control of controls) {
      for (const word of [control, 'B0' + control, 'A0' + control]) {
        const value = draft(nested);
        value.questions[0].options[1] = {
          id: 'B', rationaleZh: 'test B',
          ...(nested ? { source: { word } } : { word }),
        };
        expect(openUnitClozePreview(value)).toBeNull();
      }
    }
    for (const word of ['two words', 'two\twords', 'two\nwords', 'two\rwords', 'two\u00a0words']) {
      const value = draft(nested);
      value.questions[0].options[1] = {
        id: 'B', rationaleZh: 'test B',
        ...(nested ? { source: { word } } : { word }),
      };
      expect(openUnitClozePreview(value)?.view().questions[0].options[1]).toEqual({ id: 'B', word });
    }
  }
});

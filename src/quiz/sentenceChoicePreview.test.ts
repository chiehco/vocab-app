import { describe, expect, it } from 'vitest';
import { openSentenceChoicePreview } from './sentenceChoicePreview';

function draft() {
  return {
    id: 'review-only', status: 'draft_source_review_required', kind: 'sentence_choice',
    source: { blob: 'source-blob' },
    questions: ['q1', 'q2'].map(id => ({
      id, stem: 'Choose _____.', answer: 'B',
      options: ['alpha', 'beta', 'gamma', 'delta'].map((word, i) => ({
        id: 'ABCD'.charAt(i), word, pos: 'n.', rationaleZh: '解析 ' + word,
      })),
    })),
  };
}
const open = (value: unknown) => {
  const pin = JSON.stringify(value);
  return openSentenceChoicePreview(pin, pin, 'source-blob');
};

describe('sentence choice author preview', () => {
  it('reveals only the submitted question and keeps first submission isolated', () => {
    const value = draft();
    const attempt = open(value)!;
    expect(attempt.view()[0]).toEqual({
      id: 'q1', stem: 'Choose _____.',
      options: value.questions[0].options.map(({ id, word }) => ({ id, word })),
    });
    expect(attempt.submit('q1', 'X')).toBe(false);
    expect(attempt.submit('unknown', 'B')).toBe(false);
    expect(attempt.submit('q1', 'A')).toBe(true);
    expect(attempt.submit('q1', 'B')).toBe(false);
    const view = attempt.view();
    expect(view[0].feedback?.correct).toBe(false);
    expect(view[0].feedback?.answer).toBe('B');
    expect(view[0].feedback?.options[1]).toEqual({ ...value.questions[0].options[1], correct: true });
    expect(view[1].feedback).toBeUndefined();
    view[0].options[0].word = 'changed';
    view[0].feedback!.options[1].rationaleZh = 'changed';
    expect(attempt.view()[0].feedback?.options[1].rationaleZh).toBe('解析 beta');
    expect(attempt.view()[0].options[0].word).toBe('alpha');
    expect(attempt.submit('q2', 'B')).toBe(true);
    expect(attempt.view()[1].feedback?.correct).toBe(true);
    expect(open(value)?.view()[0].feedback).toBeUndefined();
  });
  it('requires an independent pin and source identity', () => {
    const pin = JSON.stringify(draft());
    expect(openSentenceChoicePreview(pin + ' ', pin, 'source-blob')).toBeNull();
    expect(openSentenceChoicePreview(pin, pin, 'wrong')).toBeNull();
    expect(openSentenceChoicePreview('{', '{', 'source-blob')).toBeNull();
    expect(open({ ...draft(), status: 'approved' })).toBeNull();
  });
  it('rejects duplicate display words, ambiguous blanks and invalid options', () => {
    const value = draft();
    value.questions[0].options[1].word = ' ＡＬＰＨＡ ';
    expect(open(value)).toBeNull();
    for (const stem of ['______', 'Choose _____. And _____.', '_____']) {
      const invalid = draft();
      invalid.questions[0].stem = stem;
      expect(open(invalid)).toBeNull();
    }
    const invalid = draft();
    invalid.questions[0].options[0].rationaleZh = ' ';
    expect(open(invalid)).toBeNull();
    const duplicate = draft();
    duplicate.questions[1].id = duplicate.questions[0].id;
    expect(open(duplicate)).toBeNull();
    const wrong = draft();
    wrong.questions[0].answer = 'X';
    expect(open(wrong)).toBeNull();
  });
  it('rejects a second compatibility-underscore blank in a pinned draft', () => {
    for (const code of [0xFF3F, 0xFE4D, 0xFE4E, 0xFE4F, 0xFE33, 0xFE34]) {
      const extra = String.fromCodePoint(code).repeat(5);
      for (const stem of [extra + ' Choose _____.', 'Choose _____. ' + extra]) {
        const value = draft();
        value.questions[0].stem = stem;
        expect(open(value)).toBeNull();
      }
    }
  });
  it('rejects invisible-only question content and indistinguishable English options', () => {
    for (const char of ['\u200b', '\u200d', '\u2060', '\u00ad', '\u202e', '\u0007', '\u034f', '\ufe0f']) {
      const invisible = char + ' ';
      const value = draft();
      value.questions[0].stem = invisible + '_____' + invisible;
      expect(open(value)).toBeNull();
      const id = draft();
      id.questions[0].id = invisible;
      expect(open(id)).toBeNull();
      for (const field of ['word', 'pos', 'rationaleZh', 'meaningZh']) {
        const invalid = draft();
        invalid.questions[0].options[0] = { ...invalid.questions[0].options[0], [field]: invisible };
        expect(open(invalid)).toBeNull();
      }
      const duplicate = draft();
      duplicate.questions[0].options[1].word = 'al' + char + 'pha';
      expect(open(duplicate)).toBeNull();
    }
  });
  it('keeps existing internal whitespace semantics and preserves visible feedback text', () => {
    for (const space of [' ', '\t', '\n', '\r\n', '\u00a0']) {
      const value = draft();
      value.questions[0].options[0].word = 'a' + space + 'phrase';
      value.questions[0].options[1].word = 'a phrase';
      expect(open(value)).toBeNull();
      value.questions[0].options[1].word = 'aphrase';
      expect(open(value)).not.toBeNull();
    }
    const value = draft();
    value.questions[0].options[0].rationaleZh = '解析\u200b alpha';
    const attempt = open(value)!;
    expect(attempt.submit('q1', 'A')).toBe(true);
    expect(attempt.view()[0].feedback?.options[0].rationaleZh).toBe('解析\u200b alpha');
  });
  it('preserves optional original meaning only in feedback', () => {
    const value = draft();
    const withMeaning = { ...value.questions[0].options[0], meaningZh: '原義' };
    const candidate = { ...value, questions: [{ ...value.questions[0],
      options: [withMeaning, ...value.questions[0].options.slice(1)] }] };
    const attempt = open(candidate)!;
    expect(attempt.view()[0].options[0]).toEqual({ id: 'A', word: 'alpha' });
    expect(attempt.submit('q1', 'A')).toBe(true);
    expect(attempt.view()[0].feedback?.options[0].meaningZh).toBe('原義');
  });
});

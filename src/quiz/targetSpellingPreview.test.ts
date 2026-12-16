import { describe, expect, it } from 'vitest';
import { openTargetSpellingPreview } from './targetSpellingPreview';

function draft() {
  return { id: 'test-only', status: 'draft_source_review_required', kind: 'target_spelling',
    source: { blob: 'test-blob' }, questions: ['tuition', 'yacht', 'appliance', 'superstition'].map((answer, i) => ({
      id: 'q' + i, stem: 'Test _____.', clueZh: 'test clue', posHint: 'noun',
      initial: answer[0], final: answer.slice(-1), length: answer.length, answer, feedbackZh: 'test feedback',
    })) };
}
const grade = (input: string, answer: string) => input.trim().toLowerCase() === answer;
const pin = JSON.stringify(draft());
const open = () => openTargetSpellingPreview(pin, pin, 'test-blob', grade);

describe('target spelling draft preview', () => {
  function withStem(stem: string) {
    const candidate = draft();
    candidate.questions[0].stem = stem;
    const raw = JSON.stringify(candidate);
    return openTargetSpellingPreview(raw, raw, 'test-blob', grade);
  }

  it('requires a single literal blank even after compatibility normalization', () => {
    for (const stem of ['＿＿＿＿＿ Test _____.', 'Test _____＿.', 'Test ＿＿＿＿＿.', 'Test _＿_＿_.']) {
      expect(withStem(stem), stem).toBeNull();
    }
  });

  it('rejects the target word in the prompt before it can reveal the answer', () => {
    for (const stem of [
      'Pay tuition _____.', '_____ (TUITION).', 'Pay ｔｕｉｔｉｏｎ _____.',
      'Pay tui\u200btion _____.', '_____tuition.', 'Pay tuition-based _____.',
    ]) {
      expect(withStem(stem), stem).toBeNull();
    }
  });

  it('accepts longer words and displays the original prompt unchanged', () => {
    const stem = 'Ｔrust your intuition about _____.';
    expect(withStem(stem)?.view()[0].stem).toBe(stem);
  });

  it('reveals only the first nonblank submission and isolates sessions', () => {
    const a = open();
    if (!a) throw Error('expected preview');
    expect(a.view().every(q => !('feedback' in q) && !('answer' in q))).toBe(true);
    expect(a.submit('q0', ' ')).toBe(false);
    expect(a.submit('q0', null)).toBe(false);
    expect(a.submit('missing', 'tuition')).toBe(false);
    expect(a.submit('q0', ' TUITION ')).toBe(true);
    expect(a.submit('q0', 'fees')).toBe(false);
    expect(a.view()[0].feedback).toEqual({ input: ' TUITION ', targetMatch: true, target: 'tuition', feedbackZh: 'test feedback' });
    expect(a.view().slice(1).every(q => !q.feedback)).toBe(true);
    expect(a.submit('q1', 'boat')).toBe(true);
    expect(a.view()[1].feedback?.targetMatch).toBe(false);
    const view = a.view();
    if (!view[0].feedback) throw Error('expected feedback');
    view[0].feedback.target = 'changed';
    expect(a.view()[0].feedback?.target).toBe('tuition');
    expect(open()?.view().every(q => !q.feedback)).toBe(true);
  });
  it('rejects source or content drift and malformed pinned input', () => {
    expect(openTargetSpellingPreview(pin, pin, 'wrong-blob', grade)).toBeNull();
    expect(openTargetSpellingPreview(pin + '\n', pin, 'test-blob', grade)).toBeNull();
    const altered = draft();
    altered.questions[0].feedbackZh = 'altered';
    expect(openTargetSpellingPreview(JSON.stringify(altered), pin, 'test-blob', grade)).toBeNull();
    const invalid = [null, [], {}, { ...draft(), status: 'approved' },
      { ...draft(), questions: [null] }, { ...draft(), questions: draft().questions.map(q => ({ ...q, id: 'same' })) },
      { ...draft(), questions: draft().questions.map(q => ({ ...q, length: 0 })) }];
    for (const value of invalid) {
      const raw = JSON.stringify(value);
      expect(openTargetSpellingPreview(raw, raw, 'test-blob', grade)).toBeNull();
    }
    expect(openTargetSpellingPreview('{', '{', 'test-blob', grade)).toBeNull();
  });

  it('requires one exact five-underscore blank with surrounding prompt text', () => {
    for (const stem of ['Test ______.', 'Test _________.', 'Test _____. _', '_____ ', 'Test ____.', 'Test __________.', 'Test _____ then _____.']) {
      const invalid = draft();
      invalid.questions[0].stem = stem;
      const raw = JSON.stringify(invalid);
      expect(openTargetSpellingPreview(raw, raw, 'test-blob', grade)).toBeNull();
    }
    expect(open()).not.toBeNull();
  });

  it('does not lock the first answer on invisible-only input', () => {
    for (const input of ['\u200b', '\u200c', '\u200d', '\u2060', '\u00ad', '\u202e', '\u034f', '\u0000', '\u001b', ' \u200b\u2060 \t']) {
      const a = open();
      if (!a) throw Error('expected preview');
      expect(a.submit('q0', input)).toBe(false);
      expect(a.view()[0].feedback).toBeUndefined();
      expect(a.submit('q0', ' TUITION ')).toBe(true);
      expect(a.view()[0].feedback?.targetMatch).toBe(true);
    }
    const a = open();
    if (!a) throw Error('expected preview');
    expect(a.submit('q0', '\u200btuition')).toBe(true);
    expect(a.view()[0].feedback?.targetMatch).toBe(false);
    expect(a.view()[0].feedback?.input).toBe('\u200btuition');
  });

  it('requires visible prompt text and explanations without rewriting visible content', () => {
    for (const value of ['\u200b', '\u200d', '\u2060', '\u00ad', '\u034f', '\ufe0f', '\u0000', ' \u200b\u2060\t']) {
      for (const field of ['id', 'stem', 'clueZh', 'posHint', 'feedbackZh'] as const) {
        const invalid = draft();
        invalid.questions[0][field] = field === 'stem' ? value + '_____' : value;
        const raw = JSON.stringify(invalid);
        expect(openTargetSpellingPreview(raw, raw, 'test-blob', grade)).toBeNull();
      }
    }
    const visible = draft();
    visible.questions[0].clueZh += '\u200b';
    visible.questions[0].feedbackZh += '\u200b';
    const raw = JSON.stringify(visible);
    const a = openTargetSpellingPreview(raw, raw, 'test-blob', grade);
    if (!a) throw Error('expected preview');
    expect(a.view()[0].clueZh).toBe(visible.questions[0].clueZh);
    expect(a.submit('q0', 'tuition')).toBe(true);
    expect(a.view()[0].feedback?.feedbackZh).toBe(visible.questions[0].feedbackZh);
  });
});

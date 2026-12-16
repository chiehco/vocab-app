import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import fixture from '../../docs/issue60/w2/lv5u22-target-spelling.fixture.json';
import unit from '../features/direct/curriculumLV5Unit22.json';
import { openTargetSpellingPreview } from './targetSpellingPreview';

// #87 comment 7739691647 selected the four questions in #60 comment 7437227354.
// Preserve the draft as written inside the JSON fence. No practice registration.
const pin = readFileSync('docs/issue60/w2/lv5u22-target-spelling.fixture.json', 'utf8').replace(/\r\n/g, '\n');
const path = 'src/features/direct/curriculumLV5Unit22.json';
const text = readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
const blob = createHash('sha1').update('blob ' + Buffer.byteLength(text) + '\0').update(text).digest('hex');

describe('LV5 U22 spelling preview', () => {
  it('pins the selected text and the exact source behind every target and clue', () => {
    expect(createHash('sha256').update(pin).digest('hex')).toBe(
      '34dea1a501dab165c58b17821fdfbef5e748712fa9c81db4e9d1236ac2f1a5b9',
    );
    expect(JSON.parse(pin)).toEqual(fixture);
    expect(fixture.source).toMatchObject({ path, blob });
    expect(fixture.questions).toHaveLength(4);
    for (const q of fixture.questions) {
      const matches = unit.learningItems.filter(item => item.learningItemId === q.learningItemId);
      expect(matches, q.learningItemId).toHaveLength(1);
      expect(matches[0]).toMatchObject({
        kind: 'vocabulary', displayWord: q.answer, sensePos: q.sourcePos,
        officialWordId: q.officialWordId, officialSenseId: q.officialSenseId,
        review: q.sourceReview, practiceMode: 'read_only',
      });
      // The approved clue may select only one sense from a longer gloss.
      expect(matches[0].targetMeaningZh).toContain(q.clueZh);
    }
  });

  it('rejects a different draft or source without invoking the supplied grader', () => {
    const grade = vi.fn(() => true);
    expect(openTargetSpellingPreview(pin + ' ', pin, blob, grade)).toBeNull();
    expect(openTargetSpellingPreview(pin, pin, '0'.repeat(40), grade)).toBeNull();
    expect(grade).not.toHaveBeenCalled();
  });

  it.each(fixture.questions)('preserves hints and locks the first response for $id', q => {
    const initial = fixture.questions.map(({ id, stem, clueZh, posHint, initial, final, length }) =>
      ({ id, stem, clueZh, posHint, initial, final, length }));
    const i = fixture.questions.findIndex(item => item.id === q.id);
    for (const input of [q.answer, q.answer.slice(1)]) {
      // Exercise the preview callback contract only. Production grading belongs to the caller.
      const grade = vi.fn((value: string, target: string) => value === target);
      const preview = openTargetSpellingPreview(pin, pin, blob, grade)!;
      expect(preview.view()).toStrictEqual(initial);
      expect(preview.submit(q.id, '\u200b')).toBe(false);
      expect(grade).not.toHaveBeenCalled();
      expect(preview.submit(q.id, input)).toBe(true);
      expect(preview.submit(q.id, q.answer)).toBe(false);
      expect(grade).toHaveBeenCalledExactlyOnceWith(input, q.answer);
      const after = preview.view();
      expect(after[i]).toStrictEqual({
        ...initial[i],
        feedback: { input, targetMatch: input === q.answer, target: q.answer, feedbackZh: q.feedbackZh },
      });
      expect(after.filter((_, j) => j !== i)).toStrictEqual(initial.filter((_, j) => j !== i));
    }
  });
});

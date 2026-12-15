import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import fixture from '../../docs/issue60/w2/lv4u19-art-cloze.fixture.json';
import unit from '../features/direct/curriculumLV4Unit19.json';
import { openUnitClozePreview } from './unitClozePreview';

// Fixed by the content decision in https://github.com/chiehco/vocab-app/pull/86#issuecomment-7661185127.
// The original status is part of the digest. This fixture is not a runtime admission.
const sha256 = (text: string) => createHash('sha256').update(text, 'utf8').digest('hex');

describe('LV4 U19 art exhibition cloze', () => {
  it('preserves the selected revision, including the three article edits', () => {
    expect(sha256(JSON.stringify(fixture))).toBe(
      '18daf7f14075bc6519e6ceb814328753fb863b44f5077cb9c9e34504e636ba74',
    );
    expect(sha256(fixture.passage)).toBe(
      '2119d2992ff4548a7eb9abbf3d010498bc506e5685f705cb17b418d3cce75366',
    );
  });

  it('maps all 20 choices to unique curriculum entries and each key to its target', () => {
    const choices = fixture.questions.flatMap(question => question.options);
    expect(choices).toHaveLength(20);
    expect(new Set(choices.map(o => o.source.learningItemId)).size).toBe(20);
    for (const { source } of choices) {
      const matches = unit.learningItems.filter(item => item.learningItemId === source.learningItemId);
      expect(matches, source.learningItemId).toHaveLength(1);
      const item = matches[0];
      expect(source).toEqual({
        learningItemId: item.learningItemId,
        word: item.displayWord,
        meaningZh: item.targetMeaningZh,
        pos: item.sensePos,
        officialWordId: item.officialWordId,
        officialSenseId: item.officialSenseId,
        sourceReview: item.review,
      });
    }
    for (const q of fixture.questions) {
      expect(q.options.find(o => o.id === q.answer)?.source).toEqual(q.target);
    }
  });

  it('keeps the key and explanations hidden until the five answers are submitted', () => {
    const attempt = openUnitClozePreview(fixture);
    if (!attempt) throw new Error('Expected the selected draft to open');
    const key = ['C', 'A', 'D', 'B', 'C'];
    for (const [index, q] of fixture.questions.entries()) {
      expect(attempt.view().questions[index]).toEqual({
        id: q.id, blank: q.blank, selected: null,
        options: q.options.map(o => ({ id: o.id, word: o.source.word })),
      });
      expect(attempt.select(q.id, key[index])).toBe(true);
    }
    expect(attempt.result()).toBeNull();
    expect(attempt.submit()).toBe(true);
    const result = attempt.result();
    expect(result).toMatchObject({ correct: 5, total: 5 });
    expect(result?.questions.map(q => q.options.map(o => o.rationaleZh))).toEqual(
      fixture.questions.map(q => q.options.map(o => o.rationaleZh)),
    );
    expect(openUnitClozePreview({ ...fixture, status: 'approved' })).toBeNull();
  });
});

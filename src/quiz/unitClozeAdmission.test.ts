import { createHash } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import fixture from '../../docs/issue60/w2/lv4u19-art-cloze.fixture.json';
import curriculum from '../features/direct/curriculumLV4Unit19.json';
import { verifyUnitClozeRevision } from './unitClozeAdmission';

const candidate = JSON.stringify(fixture);
const source = JSON.stringify(curriculum);

describe('LV4 U19 cloze revision verification', () => {
  it('returns only the pinned decision evidence and leaves the original draft intact', async () => {
    const verified = await verifyUnitClozeRevision(candidate, source);
    expect(verified).toEqual({
      fixtureId: 'ORIG-CLOZE-LV4U19-ART-001',
      reviewedSha256: '18daf7f14075bc6519e6ceb814328753fb863b44f5077cb9c9e34504e636ba74',
      reviewRef: 'https://github.com/chiehco/vocab-app/pull/86#issuecomment-7661185127',
      sourceBlob: 'c89a41d34ebd97cd8c67ef43832b933dc681c60d',
    });
    expect(Object.isFrozen(verified)).toBe(true);
    expect(fixture.status).toBe('candidate_pending_independent_review');
  });

  it('rejects the old passage, an altered answer, a changed explanation or a different source claim', async () => {
    const old = fixture.passage
      .replace('a particularly {{3}}', 'an {{3}}')
      .replace('needed to find a suitable {{4}}', 'needed an {{4}}')
      .replace('a very {{5}} gesture', 'a {{5}} gesture');
    const wrongKey = structuredClone(fixture);
    wrongKey.questions[0].answer = 'D';
    const edited = structuredClone(fixture);
    edited.questions[3].options[1].rationaleZh += '!';
    for (const changed of [
      { ...fixture, passage: old }, wrongKey, edited,
      { ...fixture, source: { ...fixture.source, blob: '0'.repeat(40) } },
    ]) {
      const json = JSON.stringify(changed);
      expect(json).not.toBe(candidate);
      expect(await verifyUnitClozeRevision(json, source)).toBeNull();
    }
  });

  it('rejects self-approval, injected evidence and invalid input', async () => {
    for (const input of [
      JSON.stringify({ ...fixture, status: 'approved' }),
      JSON.stringify({ ...fixture, reviewRef: 'https://github.com/chiehco/vocab-app/pull/97' }),
      '', '{', 'null', candidate + '\n',
    ]) {
      expect(await verifyUnitClozeRevision(input, source)).toBeNull();
    }
  });

  it('checks the independent curriculum snapshot even when the fixture still claims the right blob', async () => {
    const changed = structuredClone(curriculum);
    const target = fixture.questions[0].target;
    const item = changed.learningItems.find(row => row.learningItemId === target.learningItemId);
    if (!item) throw new Error('Missing curriculum target');
    item.targetMeaningZh += '!';
    expect(await verifyUnitClozeRevision(candidate, JSON.stringify(changed))).toBeNull();
    expect(await verifyUnitClozeRevision(candidate, '')).toBeNull();
  });

  it('returns no evidence when digest computation is unavailable', async () => {
    vi.stubGlobal('crypto', undefined);
    try {
      expect(await verifyUnitClozeRevision(candidate, source)).toBeNull();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

it('preserves all 20 cloze sources and restores the exact reviewed U19 snapshot', async () => {
  const prior = structuredClone(curriculum);
  const options = fixture.questions.flatMap(q => q.options.map(o => o.source));
  expect(options).toHaveLength(20);
  const supplements = ['shameless', 'amusing', 'telegram', 'misleading', 'sledge', 'sleigh'];
  for (const [i, word] of supplements.entries()) {
    const id = 'LI-LV4U19-' + word;
    const row = prior.learningItems.find(item => item.learningItemId === id);
    if (!row) throw new Error('Missing U19 supplement ' + word);
    expect(options.some(option => option.learningItemId === id)).toBe(false);
    const wordId = 'W00' + (6515 + i);
    expect(row).toMatchObject({ lexemeRef: wordId, officialWordId: wordId });
    Object.assign(row, { lexemeRef: 'SUPP-LV4U19-' + word, officialWordId: null });
  }
  for (const option of options) {
    const matches = prior.learningItems.filter(row => row.learningItemId === option.learningItemId);
    expect(matches.map(row => row.officialWordId)).toEqual([option.officialWordId]);
  }
  const original = JSON.stringify(prior);
  expect(createHash('sha256').update(original).digest('hex'))
    .toBe('df040c2a8a2e50c2b8ddb620ee03ee6012cecf4c3dd9094fb1c522be3be15657');
  expect(await verifyUnitClozeRevision(candidate, original)).toBeNull();
});

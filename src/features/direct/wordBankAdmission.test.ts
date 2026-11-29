import { describe, expect, it } from 'vitest';
import { resolveFromTrustedWordBankRegistry as resolve, selectReviewedWordBank,
  type WordBankReviewEntry, type WordBankSelection } from './wordBankAdmission';

// Synthetic format-only reference: no actual review or production approval.
const syntheticReviewRef = 'https://github.com/chiehco/vocab-app/pull/999999';
function syntheticReview(sha256: string): WordBankReviewEntry['review'] {
  return { reviewedSha256: sha256, date: '2026-11-29', uniqueAnswers: true,
    naturalPassage: true, targetMapping: true, optionExplanations: true, appropriateLevel: true };
}

async function record(status = 'approved', blankCount = 10) {
  const fixtureId = 'synthetic-test-only';
  const reviewedJson = JSON.stringify({ fixtureId, status,
    blanks: Array.from({ length: blankCount }, (_, index) => ({ index: index + 1 })),
    stages: [{ id: 'exam', optionIds: Array.from({ length: 10 }, (_, i) => `w${i}`),
      showPos: false, showBlankHints: false, feedback: 'after_passage_submit' }] });
  const digest = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(reviewedJson));
  const sha256 = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
  const selection: WordBankSelection = { fixtureId, sha256, stage: 'exam' };
  const entry: WordBankReviewEntry = { fixtureId, sha256, reviewRef: syntheticReviewRef, review: syntheticReview(sha256),
    stages: ['exam'], reviewedJson };
  return { selection, entry };
}

describe('reviewed word bank admission', () => {
  it('does not admit a caller-supplied approval or unknown production ID', async () => {
    const { selection, entry } = await record();
    expect(await selectReviewedWordBank({ ...selection, ...entry })).toBeNull();
    expect(await resolve([], selection)).toBeNull();
    expect(await resolve([entry], selection)).not.toBeNull();
  });
  it('fails closed for draft, rejected, tampered, ambiguous or mismatched records', async () => {
    const { selection, entry } = await record();
    for (const status of ['original_draft_not_approved', 'rejected', '']) {
      const draft = await record(status);
      expect(await resolve([draft.entry], draft.selection)).toBeNull();
    }
    expect(await resolve([{ ...entry, reviewedJson: entry.reviewedJson + ' ' }], selection)).toBeNull();
    expect(await resolve([entry, entry], selection)).toBeNull();
    expect(await resolve([{ ...entry, reviewRef: '' }], selection)).toBeNull();
    expect(await resolve([entry], { ...selection, fixtureId: 'different' })).toBeNull();
    expect(await resolve([entry], { ...selection, sha256: '0'.repeat(64) })).toBeNull();
    expect(await resolve([entry], { ...selection, stage: 'guided' })).toBeNull();
  });
  it('rejects a five-blank exam even if its exact version is listed', async () => {
    const { selection, entry } = await record('approved', 5);
    expect(await resolve([entry], selection)).toBeNull();
  });
});

// Shape-only synthetic records: the exact hash and requested stage are valid
// even for negative cases, so they reach the stage-specific shape guard.
async function shapeRecord(
  stage: 'guided' | 'semi_guided', optionIds: string[],
  overrides: Record<string, unknown> = {}, blankCount = 5,
) {
  const fixtureId = 'synthetic-shape-' + stage;
  const reviewedJson = JSON.stringify({ fixtureId, status: 'approved',
    blanks: Array.from({ length: blankCount }, (_, index) => ({ index: index + 1 })),
    stages: [{ id: stage, optionIds, showPos: stage === 'guided',
      showBlankHints: stage === 'guided', feedback: 'after_blank', ...overrides }] });
  const digest = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(reviewedJson));
  const sha256 = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
  const selection: WordBankSelection = { fixtureId, sha256, stage };
  const entry: WordBankReviewEntry = { fixtureId, sha256, reviewRef: syntheticReviewRef, review: syntheticReview(sha256),
    stages: [stage], reviewedJson };
  return { selection, entry };
}

describe('guided and semi-guided admission shape guards', () => {
  const ids = (count: number) => Array.from({ length: count }, (_, i) => `w${i}`);
  const guidedOptions = [ids(5), ids(5).reverse(), ['a', 'b', 'c', 'd', 'e']];
  for (const stage of ['guided', 'semi_guided'] as const) {
    const guided = stage === 'guided';
    const positive = guided ? guidedOptions : [5, 6, 7, 8].map(ids);
    for (const [index, options] of positive.entries()) {
      it(`admits exact synthetic ${stage} shape ${index + 1} only in test registry`, async () => {
        const { selection, entry } = await shapeRecord(stage, options);
        expect(await resolve([entry], selection)).toEqual({
          content: JSON.parse(entry.reviewedJson), reviewRef: entry.reviewRef,
        });
        expect(await selectReviewedWordBank(selection)).toBeNull();
      });
    }

    const negative: Array<[string, string[], Record<string, unknown>, number]> = [
      ['too few options', ids(4), {}, 5],
      ['too many options', ids(guided ? 6 : 9), {}, 5],
      ['duplicate option', ['w0', 'w1', 'w2', 'w3', 'w3'], {}, 5],
      ['wrong POS hint flag', ids(5), { showPos: !guided }, 5],
      ['wrong blank hint flag', ids(5), { showBlankHints: !guided }, 5],
      ['wrong feedback timing', ids(5), { feedback: 'after_passage_submit' }, 5],
      ['too few blanks', ids(5), {}, 4],
      ['too many blanks', ids(5), {}, 6],
    ];
    for (const [label, options, overrides, blankCount] of negative) {
      it(`rejects ${stage}: ${label} despite matching digest and review stage`, async () => {
        const { selection, entry } = await shapeRecord(stage, options, overrides, blankCount);
        expect(await resolve([entry], selection)).toBeNull();
      });
    }
  }
});

describe('review evidence format and version binding', () => {
  it('accepts only supported reference shapes in the synthetic registry', async () => {
    const { entry, selection } = await record();
    for (const reviewRef of [syntheticReviewRef,
      syntheticReviewRef + '#issuecomment-999999',
      'https://github.com/chiehco/vocab-app/issues/999999#issuecomment-999999']) {
      expect(await resolve([{ ...entry, reviewRef }], selection)).not.toBeNull();
    }
    for (const reviewRef of ['', 'synthetic review only',
      'https://github.com/other/vocab-app/pull/1',
      'https://github.com/chiehco/vocab-app/issues/1',
      'https://github.com/chiehco/vocab-app/pull/0',
      syntheticReviewRef + '?x=1', syntheticReviewRef + '\n',
      'https://github.com.evil.example/chiehco/vocab-app/pull/1']) {
      expect(await resolve([{ ...entry, reviewRef }], selection)).toBeNull();
    }
  });

  it('rejects missing or invalid review records and every incomplete check', async () => {
    const { entry, selection } = await record();
    const keys = ['uniqueAnswers', 'naturalPassage', 'targetMapping',
      'optionExplanations', 'appropriateLevel'] as const;
    const invalid = [undefined, null,
      { ...entry.review, reviewedSha256: '0'.repeat(64) },
      { ...entry.review, date: '2026-02-30' },
      { ...entry.review, date: '2026-2-3' },
      ...keys.flatMap(key => [undefined, false, 'true'].map(value => ({ ...entry.review, [key]: value })))];
    for (const review of invalid) {
      expect(await resolve([{ ...entry, review } as unknown as WordBankReviewEntry], selection)).toBeNull();
    }
  });

  it('rejects changed content even after its digest is recomputed if review stays on the old version', async () => {
    const { entry, selection } = await record();
    const changed = JSON.parse(entry.reviewedJson);
    changed.blanks[0].answer = 'changed-after-review';
    const reviewedJson = JSON.stringify(changed);
    const digest = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(reviewedJson));
    const sha256 = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
    expect(await resolve([{ ...entry, sha256, reviewedJson }], { ...selection, sha256 })).toBeNull();
  });
});

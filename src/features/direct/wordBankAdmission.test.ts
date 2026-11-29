import { describe, expect, it } from 'vitest';
import { resolveFromTrustedWordBankRegistry as resolve, selectReviewedWordBank,
  type WordBankReviewEntry, type WordBankSelection } from './wordBankAdmission';

async function record(status = 'approved', blankCount = 10) {
  const fixtureId = 'synthetic-test-only';
  const reviewedJson = JSON.stringify({ fixtureId, status,
    blanks: Array.from({ length: blankCount }, (_, index) => ({ index: index + 1 })),
    stages: [{ id: 'exam', optionIds: Array.from({ length: 10 }, (_, i) => `w${i}`),
      showPos: false, showBlankHints: false, feedback: 'after_passage_submit' }] });
  const digest = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(reviewedJson));
  const sha256 = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
  const selection: WordBankSelection = { fixtureId, sha256, stage: 'exam' };
  const entry: WordBankReviewEntry = { fixtureId, sha256, reviewRef: 'synthetic review only',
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

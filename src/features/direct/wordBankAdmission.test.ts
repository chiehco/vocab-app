import { describe, expect, it } from 'vitest';
import { resolveFromTrustedWordBankRegistry as resolve, selectReviewedWordBank,
  type WordBankReviewEntry, type WordBankSelection } from './wordBankAdmission';
import { startSemiGuidedWordBank, classifySemiGuidedWord, beginSemiGuidedPassage,
  chooseSemiGuidedWord, submitSemiGuidedWordBank, semiGuidedWordBankView } from './wordBankClassification';
import { startWordBankAttempt, setWordBankChoice, finishWordBankAttempt, wordBankView,
  type WordBankContent } from './wordBankView';

// Synthetic format-only reference: no actual review or production approval.
const syntheticReviewRef = 'https://github.com/chiehco/vocab-app/pull/999999';
function syntheticReview(sha256: string): WordBankReviewEntry['review'] {
  return { reviewedSha256: sha256, date: '2026-11-29', uniqueAnswers: true,
    naturalPassage: true, targetMapping: true, optionExplanations: true, appropriateLevel: true };
}

function syntheticBody(optionIds: string[], blankCount: number) {
  return {
    passage: Array.from({ length: blankCount }, (_, i) => `(${i + 1}) ___`).join(' '),
    options: optionIds.map(id => ({ id, pos: 'v.' })),
    blanks: Array.from({ length: blankCount }, (_, index) => ({
      index: index + 1, answer: optionIds[index] ?? '', guideHint: 'synthetic hint',
      optionReviews: Object.fromEntries(optionIds.map(id => [
        id, { correct: id === optionIds[index], reasonZh: 'synthetic test reason' },
      ])),
    })),
  };
}

async function record(status = 'approved', blankCount = 10) {
  const fixtureId = 'synthetic-test-only';
  const reviewedJson = JSON.stringify({ fixtureId, status,
    ...syntheticBody(Array.from({ length: 10 }, (_, i) => `w${i}`), blankCount),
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

// Complete synthetic records: the exact hash and requested stage are valid
// even for negative cases, so they reach the stage-specific shape guard.
async function shapeRecord(
  stage: 'guided' | 'semi_guided', optionIds: string[],
  overrides: Record<string, unknown> = {}, blankCount = 5,
) {
  const fixtureId = 'synthetic-shape-' + stage;
  const reviewedJson = JSON.stringify({ fixtureId, status: 'approved',
    ...syntheticBody(optionIds, blankCount),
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

type SyntheticBody = {
  passage: string; options: Array<{ id: string; pos?: unknown }>;
  blanks: Array<{ index: number; answer: string; guideHint: string;
    optionReviews: Record<string, { correct: boolean; reasonZh: string }> }>;
};
type Mutation = (body: SyntheticBody) => void;

async function contractRecord(stage: WordBankSelection['stage'], mutate: Mutation) {
  const base = stage === 'exam' ? await record() :
    await shapeRecord(stage, Array.from({ length: stage === 'guided' ? 5 : 8 }, (_, i) => `w${i}`));
  const body = JSON.parse(base.entry.reviewedJson) as SyntheticBody;
  mutate(body);
  const reviewedJson = JSON.stringify(body);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(reviewedJson));
  const sha256 = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
  return { entry: { ...base.entry, reviewedJson, sha256, review: syntheticReview(sha256) },
    selection: { ...base.selection, sha256 } };
}

describe('admission and playable content contract', () => {
  for (const stage of ['guided', 'semi_guided', 'exam'] as const) {
    it(`admits playable ${stage} only in synthetic registry`, async () => {
      const { entry, selection } = await contractRecord(stage, () => {});
      const resolved = await resolve([entry], selection);
      expect(resolved).not.toBeNull();
      expect(await selectReviewedWordBank(selection)).toBeNull();
      const content = resolved!.content as WordBankContent;
      if (stage === 'semi_guided') {
        let a = startSemiGuidedWordBank(content);
        for (const item of a.classifications) a = classifySemiGuidedWord(a, item.id, 'v.');
        a = beginSemiGuidedPassage(a);
        for (const blank of content.blanks) a = chooseSemiGuidedWord(a, blank.index, blank.answer);
        expect(semiGuidedWordBankView(submitSemiGuidedWordBank(a)).passage.score?.correct).toBe(5);
      } else {
        let a = startWordBankAttempt(content, stage);
        for (const blank of content.blanks) a = setWordBankChoice(a, blank.index, blank.answer);
        expect(wordBankView(finishWordBankAttempt(a)).score?.correct).toBe(content.blanks.length);
      }
    });
    const bad: Array<[string, Mutation]> = [
      ['empty passage', b => { b.passage = ''; }],
      ['unnumbered blank', b => { b.passage += ' ___'; }],
      ['missing option', b => { b.options.pop(); }],
      ['duplicate option identity', b => { b.options.push(b.options[0]); }],
      ['duplicate answer', b => { b.blanks[1].answer = b.blanks[0].answer; }],
      ['unknown answer', b => { b.blanks[0].answer = 'unknown'; }],
      ['missing review', b => { delete b.blanks[0].optionReviews.w0; }],
      ['wrong review flag', b => { b.blanks[0].optionReviews.w0.correct = false; }],
      ['empty review reason', b => { b.blanks[0].optionReviews.w0.reasonZh = ' '; }],
    ];
    for (const [name, mutate] of bad) {
      it(`rejects ${stage} ${name} despite freshly matching review digest`, async () => {
        const { entry, selection } = await contractRecord(stage, mutate);
        expect(await resolve([entry], selection)).toBeNull();
      });
    }
  }
  for (const pos of ['vt.', 'vi.', 'vt./vi.', 'n./v.', 'v.']) {
    it(`admits and classifies ${pos} without rewriting source`, async () => {
      const { entry, selection } = await contractRecord('semi_guided', b => { b.options[7].pos = pos; });
      const resolved = await resolve([entry], selection);
      expect(resolved).not.toBeNull();
      let a = startSemiGuidedWordBank(resolved!.content as WordBankContent);
      for (const item of a.classifications) a = classifySemiGuidedWord(a, item.id, 'v.');
      a = beginSemiGuidedPassage(a);
      for (const blank of a.attempt.content.blanks) a = chooseSemiGuidedWord(a, blank.index, blank.answer);
      a = submitSemiGuidedWordBank(a);
      expect(semiGuidedWordBankView(a).classifications.find(o => o.id === 'w7')?.correct).toBe(true);
      expect(a.attempt.content.options[7].pos).toBe(pos);
    });
  }
  for (const pos of ['prep.', 'conj.', 'phr.', 'v./prep.', '', null, 3, undefined]) {
    it(`rejects unsupported semi-guided POS ${String(pos)} even on an unused distractor`, async () => {
      const { entry, selection } = await contractRecord('semi_guided', b => { b.options[7].pos = pos; });
      expect(await resolve([entry], selection)).toBeNull();
    });
  }
  it('rejects guided missing hints or POS and exam non-contiguous indices', async () => {
    const cases: Array<[WordBankSelection['stage'], Mutation]> = [
      ['guided', b => { b.blanks[0].guideHint = ''; }],
      ['guided', b => { b.options[0].pos = null; }],
      ['exam', b => { b.blanks[9].index = 11; b.passage = b.passage.replace('(10)', '(11)'); }],
    ];
    for (const [stage, mutate] of cases) {
      const { entry, selection } = await contractRecord(stage, mutate);
      expect(await resolve([entry], selection)).toBeNull();
    }
  });
});

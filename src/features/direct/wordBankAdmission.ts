import libraryVolunteers from './reviewedWordBanks/lv3u12-library-volunteers.json';
import schoolRadioExam from './reviewedWordBanks/lv3u12-school-radio-exam.json';
import { startSemiGuidedWordBank } from './wordBankClassification';
import { startWordBankAttempt, type WordBankContent } from './wordBankView';

export type ReviewedWordBankStage = 'guided' | 'semi_guided' | 'exam';
export type WordBankReviewEntry = Readonly<{
  fixtureId: string;
  sha256: string;
  reviewRef: string;
  review: Readonly<{
    reviewedSha256: string;
    date: string;
    uniqueAnswers: true;
    naturalPassage: true;
    targetMapping: true;
    optionExplanations: true;
    appropriateLevel: true;
  }>;
  stages: readonly ReviewedWordBankStage[];
  reviewedJson: string;
}>;
export type WordBankSelection = Readonly<{
  fixtureId: string;
  sha256: string;
  stage: ReviewedWordBankStage;
}>;

// Only repository-reviewed entries may be placed here. No draft imports or
// caller-supplied registries in the production entry point.
// The linked PR or issue/PR comment must explicitly approve the exact SHA-256,
// date, stages and all five checks. A registry change requires independent review.
// Local checks validate the record format and digest, not GitHub reviewer identity
// or the contents of the linked review; a fabricated registry is not trustworthy.
// Digests cover the compact JSON.stringify form, so checkout line endings cannot change them.
const lv3u12ReviewRef = 'https://github.com/chiehco/vocab-app/pull/62#issuecomment-7787490458';
const reviewedRegistry: readonly WordBankReviewEntry[] = Object.freeze([
  // The file also lists an exam stage, but five blanks cannot meet the ten-blank exam contract.
  {
    fixtureId: 'W3-LV3U12-library-volunteers-01',
    sha256: 'c5b91a7a65fe1299124ac06e9e9e3a960034abca70c0fb327a2b681203fb8bfa',
    reviewRef: lv3u12ReviewRef,
    review: {
      reviewedSha256: 'c5b91a7a65fe1299124ac06e9e9e3a960034abca70c0fb327a2b681203fb8bfa',
      date: '2026-12-17', uniqueAnswers: true, naturalPassage: true, targetMapping: true,
      optionExplanations: true, appropriateLevel: true,
    },
    stages: ['guided', 'semi_guided'],
    reviewedJson: JSON.stringify(libraryVolunteers),
  },
  {
    fixtureId: 'W3-LV3U12-school-radio-exam-01',
    sha256: '37ef187bac0cc8b24df11b25283139343a163e5314717e447e8bf7b7d406666d',
    reviewRef: lv3u12ReviewRef,
    review: {
      reviewedSha256: '37ef187bac0cc8b24df11b25283139343a163e5314717e447e8bf7b7d406666d',
      date: '2026-12-17', uniqueAnswers: true, naturalPassage: true, targetMapping: true,
      optionExplanations: true, appropriateLevel: true,
    },
    stages: ['exam'],
    reviewedJson: JSON.stringify(schoolRadioExam),
  },
]);

function hasReviewEvidence(entry: WordBankReviewEntry, sha256: string): boolean {
  const { reviewRef, review } = entry;
  if (typeof reviewRef !== 'string' || reviewRef !== reviewRef.trim() || !/^https:\/\/github\.com\/chiehco\/vocab-app\/(?:pull\/[1-9]\d*(?:#issuecomment-[1-9]\d*)?|issues\/[1-9]\d*#issuecomment-[1-9]\d*)$/.test(reviewRef)) return false;
  if (!review || review.reviewedSha256 !== sha256 ||
      typeof review.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(review.date)) return false;
  const date = new Date(review.date + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === review.date &&
    review.uniqueAnswers === true && review.naturalPassage === true && review.targetMapping === true &&
    review.optionExplanations === true && review.appropriateLevel === true;
}

// Testable resolver for a TRUSTED registry, not a route/request authorization API.
// Digest covers the exact UTF-8 artifact, including its review status and metadata.
export async function resolveFromTrustedWordBankRegistry(
  registry: readonly WordBankReviewEntry[], selection: WordBankSelection,
): Promise<Readonly<{ content: unknown; reviewRef: string }> | null> {
  try {
    const { fixtureId, sha256, stage } = selection;
    if (!fixtureId.trim() || !/^[a-f0-9]{64}$/.test(sha256) ||
        !['guided', 'semi_guided', 'exam'].includes(stage)) return null;
    const entries = registry.filter(e => e.fixtureId === fixtureId && e.sha256 === sha256);
    if (entries.length !== 1) return null;
    const entry = entries[0];
    if (!hasReviewEvidence(entry, sha256) || !entry.stages.includes(stage)) return null;
    // Snapshot strings before awaiting so a mutable caller cannot swap the payload.
    const { reviewedJson, reviewRef } = entry;
    const bytes = new TextEncoder().encode(reviewedJson);
    const hash = await globalThis.crypto.subtle.digest('SHA-256', bytes);
    const actual = Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, '0')).join('');
    if (actual !== sha256) return null;
    const content = JSON.parse(reviewedJson);
    if (content?.fixtureId !== fixtureId || content.status !== 'approved' ||
        !Array.isArray(content.blanks) || !Array.isArray(content.stages)) return null;
    const matches = content.stages.filter((s: { id?: string }) => s?.id === stage);
    if (matches.length !== 1) return null;
    const mode = matches[0];
    if (!Array.isArray(mode.optionIds) || new Set(mode.optionIds).size !== mode.optionIds.length) return null;
    const count = mode.optionIds.length;
    if (stage === 'exam' ? content.blanks.length !== 10 || count !== 10 ||
        mode.showPos !== false || mode.showBlankHints !== false || mode.feedback !== 'after_passage_submit'
      : content.blanks.length !== 5 || (stage === 'guided' ? count !== 5 ||
        mode.showPos !== true || mode.showBlankHints !== true : count < 5 || count > 8 ||
        mode.showPos !== false || mode.showBlankHints !== false) || mode.feedback !== 'after_blank') return null;
    // Admission must satisfy the same content contract as the panels.
    // No attempt is persisted and authored POS labels are not rewritten.
    const candidate: WordBankContent = content;
    if (stage === 'semi_guided') {
      startSemiGuidedWordBank(candidate);
    } else {
      const attempt = startWordBankAttempt(candidate, stage);
      if (stage === 'guided' && (
        candidate.blanks.some(b => typeof b.guideHint !== 'string' || !b.guideHint.trim()) ||
        attempt.stage.optionIds.some(id => {
          const pos = candidate.options.find(o => o.id === id)?.pos;
          return typeof pos !== 'string' || !pos.trim();
        }))) return null;
      if (stage === 'exam' && candidate.blanks.some((b, i) => b.index !== i + 1)) return null;
    }
    return { content, reviewRef };
  } catch {
    return null;
  }
}

export function selectReviewedWordBank(selection: WordBankSelection) {
  return resolveFromTrustedWordBankRegistry(reviewedRegistry, selection);
}

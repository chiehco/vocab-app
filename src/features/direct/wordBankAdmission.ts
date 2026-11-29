export type ReviewedWordBankStage = 'guided' | 'semi_guided' | 'exam';
export type WordBankReviewEntry = Readonly<{
  fixtureId: string;
  sha256: string;
  reviewRef: string;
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
const reviewedRegistry: readonly WordBankReviewEntry[] = Object.freeze([]);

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
    if (!entry.reviewRef.trim() || !entry.stages.includes(stage)) return null;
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
    // The panel adapter must still validate answers, passage and option reviews.
    return { content, reviewRef };
  } catch {
    return null;
  }
}

export function selectReviewedWordBank(selection: WordBankSelection) {
  return resolveFromTrustedWordBankRegistry(reviewedRegistry, selection);
}

type Row = Record<string, unknown>;
type Grade = (input: string, answer: string) => boolean;
type Question = {
  id: string; stem: string; clueZh: string; posHint: string;
  initial: string; final: string; length: number; answer: string; feedbackZh: string;
};
function row(v: unknown): Row | null {
  return v !== null && typeof v === 'object' && !Array.isArray(v) ? v as Row : null;
}
function text(v: unknown): v is string {
  return typeof v === 'string' &&
    v.replace(/[\p{White_Space}\p{Default_Ignorable_Code_Point}\p{Cc}]/gu, '').length > 0;
}

function validStem(stem: string, answer: string) {
  // Keep the literal placeholder and original display text. Normalize only for inspection.
  const blank = /^[^_]*_____[^_]*$/;
  if (!blank.test(stem) || !text(stem.replace('_____', ''))) return false;
  const visible = stem.normalize('NFKC')
    .replace(/[\p{Default_Ignorable_Code_Point}\p{Cc}]/gu, char => /\s/u.test(char) ? char : '')
    .toLowerCase();
  return blank.test(visible) && !visible.match(/[a-z]+/g)?.includes(answer);
}

/** Author preview only. The caller supplies an independently pinned draft JSON,
 * the actual source blob and the target-match grader. Byte equality is deliberate;
 * reformatting needs a new pin. Never grants practice eligibility or approval.
 */
export function openTargetSpellingPreview(candidateJson: string, pinnedJson: string,
  actualBlob: string, grade: Grade) {
  if (typeof candidateJson !== 'string' || candidateJson !== pinnedJson ||
      !text(actualBlob) || typeof grade !== 'function') return null;
  let draft: Row | null;
  try { draft = row(JSON.parse(candidateJson)); } catch { return null; }
  if (!draft || draft.status !== 'draft_source_review_required' ||
      draft.kind !== 'target_spelling' || !text(draft.id) ||
      row(draft.source)?.blob !== actualBlob || !Array.isArray(draft.questions) ||
      draft.questions.length !== 4) return null;
  const qs: Question[] = [];
  for (const entry of draft.questions) {
    const q = row(entry);
    if (!q) return null;
    const { id, stem, clueZh, posHint, initial, final, length, answer, feedbackZh } = q;
    if (!text(id) || !text(stem) ||
        !text(clueZh) || !text(posHint) || !text(initial) || !text(final) ||
        !text(answer) || !/^[a-z]+$/.test(answer) || !validStem(stem, answer) || !text(feedbackZh) ||
        length !== answer.length || initial !== answer[0] || final !== answer.slice(-1)) return null;
    qs.push({ id, stem, clueZh, posHint, initial, final, length, answer, feedbackZh });
  }
  if (new Set(qs.map(q => q.id)).size !== 4 || new Set(qs.map(q => q.answer)).size !== 4) return null;
  const answers = new Map<string, { input: string; targetMatch: boolean }>();
  return {
    view: () => qs.map(({ id, stem, clueZh, posHint, initial, final, length, answer, feedbackZh }) => {
      const saved = answers.get(id);
      return { id, stem, clueZh, posHint, initial, final, length,
        ...(saved ? { feedback: { ...saved, target: answer, feedbackZh } } : {}) };
    }),
    submit: (id: string, input: unknown) => {
      const q = qs.find(item => item.id === id);
      if (!q || answers.has(id) || !text(input)) return false;
      const targetMatch = grade(input, q.answer);
      if (typeof targetMatch !== 'boolean') return false;
      answers.set(id, { input, targetMatch });
      return true;
    },
  };
}

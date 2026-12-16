type Row = Record<string, unknown>;
type Option = { id: string; word: string; pos: string; rationaleZh: string; meaningZh?: string };
type Question = { id: string; stem: string; answer: string; options: Option[] };

function row(value: unknown): Row | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as Row : null;
}
function text(value: unknown): value is string {
  return typeof value === 'string' && value.replace(/[\p{White_Space}\p{Default_Ignorable_Code_Point}\p{Cc}]/gu, '').length > 0;
}

/** Author preview only. The caller must provide an independent draft pin and source blob.
 * No practice eligibility, registry admission, scoring persistence or learner progress.
 * Byte equality is deliberate; any changed draft needs a new pin.
 */
export function openSentenceChoicePreview(candidateJson: string, pinnedJson: string, actualBlob: string) {
  if (typeof candidateJson !== 'string' || candidateJson !== pinnedJson || !text(actualBlob)) return null;
  let draft: Row | null;
  try { draft = row(JSON.parse(candidateJson)); } catch { return null; }
  if (!draft || draft.status !== 'draft_source_review_required' || draft.kind !== 'sentence_choice' ||
      !text(draft.id) || row(draft.source)?.blob !== actualBlob ||
      !Array.isArray(draft.questions) || !draft.questions.length) return null;
  const questions: Question[] = [];
  for (const entry of draft.questions) {
    const q = row(entry);
    if (!q || !text(q.id) || !text(q.stem) || !/^[^_]*_____[^_]*$/.test(q.stem) ||
        !/^[^_]*_____[^_]*$/.test(q.stem.normalize('NFKC')) ||
        !text(q.stem.replace('_____', '')) || !text(q.answer) ||
        !Array.isArray(q.options) || q.options.length !== 4) return null;
    const options: Option[] = [];
    for (const [i, entry] of q.options.entries()) {
      const o = row(entry);
      if (!o || o.id !== 'ABCD'.charAt(i) || !text(o.word) || !text(o.pos) ||
          !text(o.rationaleZh) || (Object.hasOwn(o, 'meaningZh') && !text(o.meaningZh))) return null;
      options.push({ id: 'ABCD'.charAt(i), word: o.word, pos: o.pos, rationaleZh: o.rationaleZh,
        ...(text(o.meaningZh) ? { meaningZh: o.meaningZh } : {}) });
    }
    if (!options.some(o => o.id === q.answer) ||
        new Set(options.map(o => o.word.normalize('NFKC').replace(/[\p{Default_Ignorable_Code_Point}\p{Cc}]/gu, char => /\s/u.test(char) ? char : '').trim().replace(/\s+/gu, ' ').toLowerCase())).size !== 4) return null;
    questions.push({ id: q.id, stem: q.stem, answer: q.answer, options });
  }
  if (new Set(questions.map(q => q.id)).size !== questions.length) return null;
  const answers = new Map<string, string>();
  return {
    view: () => questions.map(q => {
      const selected = answers.get(q.id);
      return { id: q.id, stem: q.stem, options: q.options.map(o => ({ id: o.id, word: o.word })),
        ...(selected !== undefined ? { feedback: { selected, correct: selected === q.answer,
          answer: q.answer, options: q.options.map(o => ({ ...o, correct: o.id === q.answer })) } } : {}) };
    }),
    submit: (questionId: string, optionId: string) => {
      const q = questions.find(q => q.id === questionId);
      if (!q || answers.has(questionId) || !q.options.some(o => o.id === optionId)) return false;
      answers.set(questionId, optionId);
      return true;
    },
  };
}

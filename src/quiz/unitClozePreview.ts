type Row = Record<string, unknown>;
type Option = { id: string; word: string; rationaleZh: string };
type Question = { id: string; blank: number; answer: string; options: Option[] };

function row(value: unknown): Row | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as Row : null;
}
function nonempty(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}
function hasDisplayText(value: unknown): value is string {
  return typeof value === 'string' &&
    value.replace(/[\p{Default_Ignorable_Code_Point}\p{Cc}]/gu, '').trim().length > 0;
}

/**
 * Preview only: caller must separately verify source identity and content lock.
 * This accepts drafts, never approved content; it is not a release admission check.
 * Each blank has its own options; identical letters across blanks are allowed.
 */
export function openUnitClozePreview(input: unknown) {
  const f = row(input);
  if (!f || (f.status !== 'candidate_pending_independent_review' &&
      f.status !== 'draft_source_review_required') ||
      f.kind !== 'unit_passage_cloze' || !nonempty(f.id) ||
      !nonempty(f.passage) || !Array.isArray(f.questions) || f.questions.length !== 5) return null;
  const { id, passage } = f;
  if ([...passage.matchAll(/\{\{([1-5])\}\}/g)].map(m => m[1]).join('') !== '12345' ||
      /[{}]/.test(passage.replace(/\{\{[1-5]\}\}/g, ''))) return null;
  const questions: Question[] = [];
  for (const [index, entry] of f.questions.entries()) {
    const q = row(entry);
    if (!q || !nonempty(q.id) || q.blank !== index + 1 ||
        !Array.isArray(q.options) || q.options.length !== 4 || !nonempty(q.answer)) return null;
    const options: Option[] = [];
    for (const [i, entry] of q.options.entries()) {
      const o = row(entry);
      const letter = 'ABCD'.charAt(i);
      if (!o || o.id !== letter || !hasDisplayText(o.rationaleZh)) return null;
      // The two existing draft formats carry the word in different locations.
      if (Object.hasOwn(o, 'source') === Object.hasOwn(o, 'word')) return null;
      const word = Object.hasOwn(o, 'source') ? row(o.source)?.word : o.word;
      // Preserve layout whitespace, but reject invisible formatting and non-whitespace control codes.
      if (!nonempty(word) || /\p{Default_Ignorable_Code_Point}/u.test(word) ||
          /\p{Cc}/u.test(word.replace(/\s/gu, ''))) return null;
      options.push({ id: letter, word, rationaleZh: o.rationaleZh });
    }
    if (!options.some(o => o.id === q.answer) ||
        new Set(options.map(o => o.word.normalize('NFKC').trim().replace(/\s+/gu, ' ').toLowerCase())).size !== 4) return null;
    questions.push({ id: q.id, blank: index + 1, answer: q.answer, options });
  }
  if (new Set(questions.map(q => q.id)).size !== 5) return null;

  const answers = new Map<string, string>();
  let submitted = false;
  return {
    view: () => ({
      id, passage, submitted, answered: answers.size,
      questions: questions.map(q => ({
        id: q.id, blank: q.blank, selected: answers.get(q.id) ?? null,
        options: q.options.map(({ id, word }) => ({ id, word })),
      })),
    }),
    select: (questionId: string, optionId: string) => {
      if (submitted || !questions.some(q => q.id === questionId && q.options.some(o => o.id === optionId))) return false;
      answers.set(questionId, optionId);
      return true;
    },
    clear: (questionId: string) => !submitted && answers.delete(questionId),
    submit: () => {
      if (submitted || answers.size !== questions.length) return false;
      submitted = true;
      return true;
    },
    result: () => submitted ? {
      correct: questions.filter(q => answers.get(q.id) === q.answer).length,
      total: questions.length,
      questions: questions.map(q => ({
        id: q.id, selected: answers.get(q.id), answer: q.answer,
        options: q.options.map(o => ({ ...o, correct: o.id === q.answer })),
      })),
    } : null,
  };
}

import type { DirectAttempt, PracticeQuestion } from './model';

export type DirectAnswerOutcome = 'target' | 'alternative' | 'incorrect';
export interface AcceptedAlternative { answer: string; rationaleZh: string; reviewRef: string; policyRef: string }

export const normalizeAnswer = (text: string) => text.trim().toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ');

/** Spelling variants remain target answers; reviewed synonyms are distinct. */
export function assessAnswer(q: PracticeQuestion, value: string): DirectAnswerOutcome {
  const given = normalizeAnswer(value);
  if (given === normalizeAnswer(q.answer) ||
      !q.options.length && (q.answerForms ?? []).some(form => normalizeAnswer(form) === given)) return 'target';
  if (!q.options.length && q.acceptedAlternatives?.some(a => normalizeAnswer(a.answer) === given)) return 'alternative';
  return 'incorrect';
}

/** Saved outcomes are historical evidence: never regrade old answers on render. */
export function attemptAnswerOutcome(attempt: Pick<DirectAttempt, 'correct' | 'answerOutcome'>): DirectAnswerOutcome {
  return attempt.answerOutcome ?? (attempt.correct ? 'target' : 'incorrect');
}

export function validAnswerAssessment(attempt: DirectAttempt): boolean {
  if (attempt.answerOutcome === undefined) return attempt.alternativeReviewRef === undefined;
  if (!['target', 'alternative', 'incorrect'].includes(attempt.answerOutcome) ||
      attempt.correct !== (attempt.answerOutcome !== 'incorrect')) return false;
  return attempt.answerOutcome === 'alternative'
    ? attempt.questionId.startsWith('CLOZE-') && attempt.houseGrowth?.kind === 'none' &&
      typeof attempt.alternativeReviewRef === 'string' && !!attempt.alternativeReviewRef.trim() && attempt.alternativeReviewRef.length <= 2048
    : attempt.alternativeReviewRef === undefined;
}

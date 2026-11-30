import registry from './data/acceptedAlternativesLV3U02.json';
import type { PracticeQuestion } from './model';
import { normalizeAnswer } from './answerEvaluation';

/** Bind reviewed answers only to the exact reviewed cloze. Do not infer synonyms. */
export function attachAcceptedAlternatives(q: PracticeQuestion, source = registry): PracticeQuestion {
  if (q.options.length || q.acceptedAlternatives !== undefined || source.schemaVersion !== 1 ||
      source.languageReviewStatus !== 'independently_reviewed' ||
      !source.languageReviewRef.trim() || !source.policyRef.trim() || !source.auditRef.trim()) return q;
  const matches = source.entries.filter(r => r.questionId === q.questionId);
  if (matches.length !== 1) return q;
  const r = matches[0]!;
  if (r.learningItemId !== q.learningItemId || r.sourceType !== q.sourceType ||
      r.targetWord !== q.targetWord || r.targetMeaningZh !== q.targetMeaningZh ||
      r.answer !== q.answer || r.stem !== q.stem || r.sentenceEn !== q.sentenceEn ||
      !r.alternatives.length) return q;
  const answers = r.alternatives.map(a => normalizeAnswer(a.answer));
  if (new Set(answers).size !== answers.length || answers.some(a => !a ||
      [q.answer, ...(q.answerForms ?? [])].some(target => normalizeAnswer(target) === a)) ||
      r.alternatives.some(a => !a.rationaleZh.trim())) return q;
  return { ...q, acceptedAlternatives: r.alternatives.map(a => ({
    ...a, reviewRef: source.languageReviewRef, policyRef: source.policyRef,
  })) };
}

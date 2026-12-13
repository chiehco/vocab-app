// An isolated whole-question guard for candidate authored-context records.
// No registry or caller is enabled here; passing this guard is not content approval.
interface ContextQuestion {
  questionId: string; sourceType: string; stem: string; answer: string;
  sentenceEn?: string; sentenceZh?: string; answerForms?: string[];
  options: { id: string; text: string; rationaleZh: string }[];
}
interface SourceVariant { questionId: string; baseQuestionId: string; learningItemId: string }
interface ContextCandidate {
  questionId: string; baseQuestionId: string; learningItemId: string;
  expected: { stem: string; sentenceEn: string; sentenceZh: string;
    answerText: string; answerForms: string[]; optionTexts: string[] };
  options: { text: string; correct: boolean; expectedOldRationaleZh: string; rationaleZh: string }[];
}
const key = (s: string) => s.trim().normalize('NFKC').toLowerCase();
const sameList = (a: string[] | undefined, b: string[]) =>
  a !== undefined && a.length === b.length && a.every((v, i) => v === b[i]);
const fourUnique = (values: string[]) => values.length === 4 &&
  values.every(v => v.trim().length > 0) && new Set(values).size === 4;
const sameFourTexts = (a: string[], b: string[]) => fourUnique(a) && fourUnique(b) &&
  fourUnique(a.map(key)) && fourUnique(b.map(key)) && a.every(v => b.includes(v));

export function buildContextCandidate(
  q: ContextQuestion, v: SourceVariant, c: ContextCandidate, source: string, enabled = false,
) {
  if (!enabled || !source.trim() || q.sourceType !== 'practice_context_choice' ||
      q.questionId !== c.questionId || 'CHOICE-' + v.questionId !== c.questionId ||
      'CHOICE-' + v.baseQuestionId !== c.baseQuestionId || v.learningItemId !== c.learningItemId) return undefined;
  const e = c.expected;
  if (q.stem !== e.stem || q.sentenceEn !== e.sentenceEn || q.sentenceZh !== e.sentenceZh ||
      !e.sentenceZh.trim() || !sameList(q.answerForms, e.answerForms) ||
      !fourUnique(q.options.map(o => o.id)) ||
      !sameFourTexts(q.options.map(o => o.text), e.optionTexts) ||
      !sameFourTexts(c.options.map(o => o.text), e.optionTexts) ||
      q.options.find(o => o.id === q.answer)?.text !== e.answerText) return undefined;
  const correct = c.options.filter(o => o.correct === true);
  if (correct.length !== 1 || correct[0].text !== e.answerText ||
      !correct[0].rationaleZh.includes(e.sentenceZh)) return undefined;
  for (const o of q.options) {
    const next = c.options.find(n => n.text === o.text);
    if (!next || next.expectedOldRationaleZh !== o.rationaleZh ||
        !next.rationaleZh.trim() || next.correct !== (o.id === q.answer)) return undefined;
  }
  return { questionId: q.questionId, sentenceEn: e.sentenceEn, answerText: e.answerText,
    source, options: Object.fromEntries(c.options.map(o => [key(o.text), o.rationaleZh])) };
}

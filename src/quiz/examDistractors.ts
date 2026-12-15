import type { RelationRecord, WordRecord } from "../db/types";
import { hasChoiceLabels, pickDistractors, shuffle } from "./distractors";

function normalizedForms(word: WordRecord): string[] {
  return [word.word, ...(word.wordVariants ?? [])].map((value) => value.trim().toLowerCase());
}

function wordLookup(words: WordRecord[]): Map<string, WordRecord | null> {
  const lookup = new Map<string, WordRecord | null>();
  for (const word of words) {
    for (const form of normalizedForms(word)) {
      if (!form) continue;
      if (!lookup.has(form)) lookup.set(form, word);
      // A spelling shared by distinct IDs in this pool is not a unique related endpoint.
      else if (lookup.get(form)?.wordId !== word.wordId) lookup.set(form, null);
    }
  }
  return lookup;
}

/** Prefer real exam distractors, then fill any missing slots with the generic picker. */
export function pickExamDistractors(
  target: WordRecord,
  allWords: WordRecord[],
  relations: RelationRecord[],
  count = 3,
): WordRecord[] {
  if (count <= 0) return [];
  // Include the target even when the caller supplies only distractor candidates.
  const lookup = wordLookup([target, ...allWords]);
  const targetForms = new Set(normalizedForms(target));
  const preferred: WordRecord[] = [];

  for (const relation of relations) {
    if (relation.relationType !== "exam_distractor") continue;
    const sourceForm = relation.word.trim().toLowerCase();
    if (!targetForms.has(sourceForm) || lookup.get(sourceForm)?.wordId !== target.wordId) continue;
    const related = lookup.get(relation.relatedWord.trim().toLowerCase());
    if (related) preferred.push(related);
  }

  return pickDistractors(target, allWords, count, preferred);
}

export interface ChoiceQuestion {
  target: WordRecord;
  options: WordRecord[];
}

/** A scored four-choice question must have a visible answer and three distinct alternatives. */
export function buildChoiceQuestion(
  target: WordRecord,
  pool: WordRecord[],
  relations: RelationRecord[] = [],
): ChoiceQuestion | null {
  if (!hasChoiceLabels(target)) return null;
  const alternatives = relations.length
    ? pickExamDistractors(target, pool, relations)
    : pickDistractors(target, pool);
  if (alternatives.length !== 3) return null;
  return { target, options: shuffle([target, ...alternatives]) };
}

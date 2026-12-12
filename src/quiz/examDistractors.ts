import type { RelationRecord, WordRecord } from "../db/types";
import { pickDistractors } from "./distractors";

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
  const picked: WordRecord[] = [];
  const used = new Set<string>(targetForms);
  const meanings = new Set([(target.meaningZh ?? "").trim()]);

  const eligible = (w: WordRecord): boolean => {
    const meaning = w.meaningZh?.trim();
    return !!w.word.trim() && !!meaning && !meanings.has(meaning)
      && !normalizedForms(w).some((form) => !!form && used.has(form));
  };
  const add = (w: WordRecord): void => {
    const meaning = w.meaningZh?.trim();
    if (!meaning) return;
    picked.push(w);
    for (const form of normalizedForms(w)) used.add(form);
    meanings.add(meaning);
  };

  for (const relation of relations) {
    if (relation.relationType !== "exam_distractor") continue;
    const sourceForm = relation.word.trim().toLowerCase();
    if (!targetForms.has(sourceForm) || lookup.get(sourceForm)?.wordId !== target.wordId) continue;
    const related = lookup.get(relation.relatedWord.trim().toLowerCase());
    if (!related || !eligible(related)) continue;
    add(related);
    if (picked.length >= count) return picked;
  }

  while (picked.length < count) {
    const fallback = pickDistractors(target, allWords.filter(eligible), 1)[0];
    if (!fallback) break;
    add(fallback);
  }
  return picked;
}

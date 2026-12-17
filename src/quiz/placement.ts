import type { WordRecord } from "../db/types";
import { shuffle } from "./distractors";
import { buildChoiceQuestion, type ChoiceQuestion } from "./examDistractors";
import { ALL_LEVELS } from "../db/progressDb";

export type PlacementQuestion = ChoiceQuestion;

export interface LevelResult {
  level: string;
  correct: number;
  total: number;
}

export const PLACEMENT_PER_LEVEL = 4;

/** 每級抽 N 個字，由易到難排列。任一級無法出足四選一題目時回傳空陣列。 */
export function buildPlacementQuiz(
  allWords: WordRecord[],
  perLevel = PLACEMENT_PER_LEVEL,
): PlacementQuestion[] {
  if (!Number.isInteger(perLevel) || perLevel < 1) return [];
  const questions: PlacementQuestion[] = [];
  const usedIds = new Set<string>();
  for (const level of ALL_LEVELS) {
    const pool = allWords.filter((w) => w.level === level && w.meaningZh);
    if (pool.length < perLevel) return [];
    const quota = questions.length + perLevel;
    for (const target of shuffle(pool)) {
      if (usedIds.has(target.wordId)) continue;
      const question = buildChoiceQuestion(target, allWords);
      if (!question) continue;
      questions.push(question);
      usedIds.add(target.wordId);
      if (questions.length === quota) break;
    }
    if (questions.length < quota) return [];
  }
  return questions; // 依 LV1→LV6 順序，由易到難
}

/**
 * 估算程度：從 LV1 往上找第一個答對率低於門檻（75%）的等級，
 * 那一級就是建議的起點；全部達標則建議從最高級開始。
 */
export function scorePlacement(results: LevelResult[]): {
  results: LevelResult[];
  recommendedLevel: string;
} {
  const ordered = ALL_LEVELS.map(
    (lv) => results.find((r) => r.level === lv) ?? { level: lv, correct: 0, total: 0 },
  );
  let recommended = ALL_LEVELS[ALL_LEVELS.length - 1];
  for (const r of ordered) {
    const accuracy = r.total > 0 ? r.correct / r.total : 0;
    if (accuracy < 0.75) {
      recommended = r.level;
      break;
    }
  }
  return { results: ordered, recommendedLevel: recommended };
}

import type { ReviewLogEntry, ReviewMode } from "../../db/types";
import { addDaysStr } from "../../lib/dates";
import { parseISO } from "date-fns";

const gradedModes = new Set<ReviewMode>(["quiz-w2m", "quiz-m2w", "quiz-image", "fill-blank", "slash"]);

// Use the same local calendar as check-ins, including the whole of today.
export function quizSummary(today: string) {
  const from = parseISO(addDaysStr(today, -6)).getTime();
  const until = parseISO(addDaysStr(today, 1)).getTime();
  let totalCorrect = 0, recent = 0, recentCorrect = 0;
  return {
    count({ mode, grade, reviewedAt }: Pick<ReviewLogEntry, "mode" | "grade" | "reviewedAt">) {
      if (!gradedModes.has(mode)) return;
      if (grade > 0) totalCorrect++;
      const time = Date.parse(reviewedAt);
      if (time >= from && time < until) {
        recent++;
        if (grade > 0) recentCorrect++;
      }
    },
    result() {
      return { totalCorrect, recent, recentCorrect, rate: recent ? Math.round(100 * recentCorrect / recent) : null };
    },
  };
}

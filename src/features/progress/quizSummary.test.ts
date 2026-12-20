import { expect, it } from "vitest";
import { quizSummary } from "./quizSummary";

it("counts 60 right out of 100 and excludes self reports, recap and flashcards", () => {
  const quiz = quizSummary("2026-12-21");
  const reviewedAt = new Date(2026, 11, 21, 12).toISOString();
  for (let i = 0; i < 100; i++) quiz.count({ mode: "quiz-w2m", grade: i < 60 ? 2 : 0, reviewedAt });
  for (const mode of ["known", "same-day-recap", "flashcard"] as const) quiz.count({mode, grade: 3, reviewedAt});
  expect(quiz.result()).toEqual({totalCorrect: 60, recent: 100, recentCorrect: 60, rate: 60});
});

it("distinguishes zero answers from zero correct at local midnight across years", () => {
  const quiz = quizSummary("2027-01-02");
  quiz.count({ mode: "slash", grade: 2, reviewedAt: new Date(2026, 11, 26, 23, 59).toISOString() });
  expect(quiz.result().rate).toBeNull();
  quiz.count({ mode: "fill-blank", grade: 0, reviewedAt: new Date(2026, 11, 27).toISOString() });
  expect(quiz.result().rate).toBe(0);
  quiz.count({ mode: "quiz-image", grade: 2, reviewedAt: new Date(2027, 0, 2, 23, 59).toISOString() });
  quiz.count({ mode: "quiz-m2w", grade: 0, reviewedAt: new Date(2027, 0, 3).toISOString() });
  expect(quiz.result()).toEqual({totalCorrect: 2, recent: 2, recentCorrect: 1, rate: 50});
});

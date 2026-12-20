import { differenceInCalendarDays, parseISO } from 'date-fns';
import { contentDb } from '../db/contentDb';
import { getLogicalCardStates } from '../db/progressIdentity';
import { getSetting, progressDb } from '../db/progressDb';
import type { ReviewLogEntry } from '../db/types';
import { addDaysStr, todayStr } from '../lib/dates';
import { sortStandaloneStudyWords } from '../quiz/examScope';

// Planning estimates, not measured learning speed or a claim of mastery.
export const DAILY_PLAN_MINUTES = 15;
export const REVIEW_SECONDS = 20;
export const NEW_WORD_SECONDS = 60;
export const CONSOLIDATION_DAYS = 28;
const count = (n: number) => Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0;

// Only completed local days and actual scheduled recalls inform today's load.
// The estimate never changes an individual card, raises a cap or removes due work.
export function reviewAllowance(logs: Pick<ReviewLogEntry, 'mode' | 'grade' | 'schedulingApplied' | 'reviewedAt'>[]) {
  const recalls = logs.filter(log => log.mode === 'flashcard' && log.schedulingApplied === true);
  if (recalls.length < 10) return REVIEW_SECONDS;
  const missed = recalls.filter(log => log.grade === 0).length;
  return REVIEW_SECONDS + Math.round(REVIEW_SECONDS * missed / recalls.length);
}

export function calculateDailyPlan(input: {
  unseen: number; due: number; daysLeft: number; cap: number; newToday: number; answersToday: number; reviewSeconds?: number;
}) {
  const unseen=count(input.unseen), due=count(input.due), daysLeft=count(input.daysLeft);
  const newToday=count(input.newToday), answersToday=Math.max(newToday,count(input.answersToday));
  const cap=Math.min(10,count(input.cap));
  const learningDays=Math.max(1,daysLeft-CONSOLIDATION_DAYS);
  const neededPerDay=Math.ceil((unseen+newToday)/learningDays);
  const dailyTarget=daysLeft > 0 ? Math.min(cap,Math.max(8,neededPerDay)) : 0;
  const reviewSeconds=Math.max(REVIEW_SECONDS, Math.min(2 * REVIEW_SECONDS, count(input.reviewSeconds ?? REVIEW_SECONDS)));
  const spentSeconds=newToday*NEW_WORD_SECONDS+(answersToday-newToday)*reviewSeconds;
  const remainingSeconds=Math.max(0,DAILY_PLAN_MINUTES*60-spentSeconds-due*reviewSeconds);
  // Reserve the initial encounter AND one formal recall for each new word.
  const timeSlots=Math.floor(remainingSeconds/(NEW_WORD_SECONDS+reviewSeconds));
  const remainingNew=Math.min(unseen,Math.max(0,dailyTarget-newToday),timeSlots);
  const overBudget=spentSeconds+due*reviewSeconds>DAILY_PLAN_MINUTES*60;
  return {reviewSeconds,unseen,due,daysLeft,cap,dailyTarget,neededPerDay,newToday,remainingNew,spentSeconds,
    estimatedRemainingMinutes:Math.ceil((due*reviewSeconds+remainingNew*(NEW_WORD_SECONDS+reviewSeconds))/60),
    overBudget,paceTooSlow:unseen>0 && neededPerDay>cap,
    consolidationDays:CONSOLIDATION_DAYS};
}

/** Shared by the GSAT overview, automatic new-word entry and review queue. Read-only. */
export async function getDailyLearningPlan(today=todayStr()) {
  const [words,priorities,cards,cap,checkIn,examDate,history] = await Promise.all([
    contentDb.words.toArray(),contentDb.examPriorities.toArray(),getLogicalCardStates(),
    getSetting<number>('dailyNewWordCap'),progressDb.checkIns.get(today),getSetting<string>('examDate'),
    progressDb.reviewLogs.where('reviewedAt').between(
      parseISO(addDaysStr(today,-7)).toISOString(), parseISO(today).toISOString(), true, false
    ).toArray(),
  ]);
  const eligible=sortStandaloneStudyWords(words,priorities);
  const eligibleSet=new Set(eligible.map(w=>w.word)), known=new Set(cards.map(c=>c.word));
  const due=cards.filter(c=>eligibleSet.has(c.word) && (c.dueDate<=today || c.practicePending)).length;
  const unseen=eligible.filter(w=>!known.has(w.word)).length;
  return calculateDailyPlan({unseen,due,daysLeft:differenceInCalendarDays(parseISO(examDate),parseISO(today)),cap,
    reviewSeconds:reviewAllowance(history),newToday:checkIn?.newWordsCount ?? 0,answersToday:checkIn?.reviewCount ?? 0});
}

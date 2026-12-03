import 'fake-indexeddb/auto';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import registry from './data/acceptedAlternativesLV3U02.json';
import { attachAcceptedAlternatives } from './acceptedAlternatives';
import { assessAnswer, attemptAnswerOutcome, validAnswerAssessment } from './answerEvaluation';
import { allQuestions, practiceQuestions, isCorrectAnswer, questionForMode, wrongQuestionIds } from './model';
import { progressDb } from '../../db/progressDb';
import { startSession, submitAnswer, updateQuestion } from './store';
import { exportProgress, importProgress, validateBackup } from '../../backup/backup';
import { directRoundId } from '../rewards/model';
import { presentRewardRound } from '../rewards/store';

beforeEach(async () => { await progressDb.delete(); await progressDb.open(); });
afterEach(async () => { vi.restoreAllMocks(); await progressDb.delete(); });
const question = (id: string) => practiceQuestions.find(q => q.questionId === id)!;

it.each(registry.entries)('$targetWord distinguishes target, reviewed alternative and incorrect', entry => {
  const q = question(entry.questionId);
  expect(q.acceptedAlternatives).toEqual(entry.alternatives.map(a => ({
    ...a, reviewRef: registry.languageReviewRef, policyRef: registry.policyRef,
  })));
  expect(assessAnswer(q, entry.answer)).toBe('target');
  expect(assessAnswer(q, '  ' + entry.alternatives[0].answer.toUpperCase() + '  ')).toBe('alternative');
  expect(isCorrectAnswer(q, entry.alternatives[0].answer)).toBe(true);
  for (const wrong of ['', 'zzzz', entry.alternatives[0].answer + 's', 'I think ' + entry.answer]) {
    expect(assessAnswer(q, wrong)).toBe('incorrect');
  }
  const basic = question(questionForMode(q.questionId, 'basic'));
  expect(basic.acceptedAlternatives).toBeUndefined();
  expect(assessAnswer(basic, basic.answer)).toBe('target');
  expect(assessAnswer(basic, entry.alternatives[0].answer)).toBe('incorrect');
});

it('binds only five exact reviewed clozes and keeps spelling variants as target answers', () => {
  expect(practiceQuestions.filter(q => q.acceptedAlternatives).map(q => q.questionId)).toEqual(registry.entries.map(e => e.questionId));
  const catalogue = practiceQuestions.find(q => !q.options.length && q.answerForms?.includes('catalogue'))!;
  expect(catalogue).toBeDefined();
  expect(assessAnswer(catalogue, ' Catalogue ')).toBe('target');
  const other = question('CLOZE-ORIG-20260912-LV3U02-003');
  expect(other.acceptedAlternatives).toBeUndefined();
  expect(assessAnswer(other, 'allowed')).toBe('incorrect');
});

it('rejects identity, text, review, duplicate and alternative-list drift without mutating source questions', () => {
  const raw = allQuestions.find(q => q.questionId === registry.entries[0].questionId)!;
  const before = structuredClone(raw);
  for (const key of ['questionId', 'learningItemId', 'sourceType', 'targetWord', 'targetMeaningZh', 'answer', 'stem', 'sentenceEn'] as const) {
    const drift = { ...raw, [key]: 'synthetic-drift' };
    expect(attachAcceptedAlternatives(drift)).toBe(drift);
  }
  for (const bad of [
    { ...registry, schemaVersion: 99 },
    { ...registry, languageReviewStatus: 'draft' },
    { ...registry, languageReviewRef: '' },
    { ...registry, policyRef: '' },
    { ...registry, auditRef: '' },
    { ...registry, entries: [...registry.entries, registry.entries[0]] },
    { ...registry, entries: registry.entries.map((e, i) => i ? e : { ...e, alternatives: [] }) },
    { ...registry, entries: registry.entries.map((e, i) => i ? e : { ...e, alternatives: [e.alternatives[0], e.alternatives[0]] }) },
    { ...registry, entries: registry.entries.map((e, i) => i ? e : { ...e, alternatives: [{ answer: e.answer, rationaleZh: 'same target' }] }) },
  ]) expect(attachAcceptedAlternatives(raw, bad)).toBe(raw);
  expect(raw).toEqual(before);
});

it.each(registry.entries)('$targetWord saves the three states, clears mistakes and roundtrips review evidence', async entry => {
  const q = question(entry.questionId);
  const answer = async (value: string) => {
    const s = await startSession([q.questionId], '合成同義詞測試', undefined, [q.questionId], 'advanced');
    await updateQuestion(s.id, q.questionId, { choice: value });
    return (await submitAnswer(s.id, q.questionId))!;
  };
  const wrong = await answer('zzzz');
  expect(wrong).toMatchObject({ correct: false, answerOutcome: 'incorrect' });
  expect(wrongQuestionIds(await progressDb.directAttempts.toArray())).toEqual([q.questionId]);
  const alt = await answer(entry.alternatives[0].answer);
  expect(alt).toMatchObject({ correct: true, answerOutcome: 'alternative', alternativeReviewRef: registry.languageReviewRef, schedulingApplied: false, houseGrowth: { kind: 'none' } });
  expect(wrongQuestionIds(await progressDb.directAttempts.toArray())).toEqual([]);
  const target = await answer(entry.answer);
  expect(target).toMatchObject({ correct: true, answerOutcome: 'target' });
  expect(target.alternativeReviewRef).toBeUndefined();
  expect(await progressDb.reviewLogs.count()).toBe(0);
  expect(await progressDb.cardStates.count()).toBe(0);
  expect(validAnswerAssessment({ ...alt, questionId: 'CHOICE-' + alt.questionId })).toBe(false);
  expect(validAnswerAssessment({ ...alt, questionId: 'GSAT-synthetic' })).toBe(false);
  const backup = await exportProgress();
  expect(validateBackup(backup)).toBeNull();
  await progressDb.directAttempts.clear();
  await importProgress(backup);
  expect((await exportProgress()).data).toEqual(backup.data);
  for (const change of [{ answerOutcome: 'unknown' }, { correct: false }, { alternativeReviewRef: '' }, { houseGrowth: { kind: 'learning', day: '2026-12-03' } }, { houseGrowth: undefined }]) {
    const bad = structuredClone(backup);
    Object.assign(bad.data.directAttempts!.find(a => a.id === alt.id)!, change);
    expect(validateBackup(bad)).toBe('備份含無效作答判定');
    await expect(importProgress(bad)).rejects.toThrow();
    expect((await exportProgress()).data).toEqual(backup.data);
  }
});

it('preserves old saved verdicts and backups without retroactive reward or regrading', async () => {
  const entry = registry.entries[0];
  const s = await startSession([entry.questionId], '合成舊紀錄', undefined, [entry.questionId], 'advanced');
  await updateQuestion(s.id, entry.questionId, { choice: entry.alternatives[0].answer });
  const legacy = { id: s.id + ':' + entry.questionId, sessionId: s.id, questionId: entry.questionId,
    revision: s.revision, choice: entry.alternatives[0].answer, correct: false, firstAttempt: true,
    hintUsed: false, lookedUpWords: [], answeredAt: 1, schedulingApplied: false as const };
  await progressDb.directAttempts.add(legacy);
  expect(attemptAnswerOutcome(legacy)).toBe('incorrect');
  expect(validateBackup(await exportProgress())).toBeNull();
  await expect(submitAnswer(s.id, entry.questionId, true)).resolves.toBeUndefined();
  expect(await progressDb.directAttempts.get(legacy.id)).toEqual(legacy);
  expect(await progressDb.rewardLedger.count()).toBe(0);
});

it('commits an alternative and existing correct-answer rewards once, and rolls both back on failure', async () => {
  const entry = registry.entries[0];
  const s = await startSession([entry.questionId], '合成獎勵', undefined, [entry.questionId], 'advanced');
  await presentRewardRound(directRoundId(s.id), 1, Date.now(), 'fill-v2');
  await updateQuestion(s.id, entry.questionId, { choice: entry.alternatives[0].answer });
  vi.spyOn(progressDb.rewardLedger, 'add').mockRejectedValueOnce(Error('synthetic write failure'));
  await expect(submitAnswer(s.id, entry.questionId, true)).rejects.toThrow();
  expect(await progressDb.directAttempts.count()).toBe(0);
  expect(await progressDb.rewardLedger.count()).toBe(0);
  await Promise.all([submitAnswer(s.id, entry.questionId, true), submitAnswer(s.id, entry.questionId, true)]);
  expect(await progressDb.directAttempts.count()).toBe(1);
  expect(await progressDb.rewardLedger.count()).toBe(1);
  expect((await progressDb.rewardWallet.get('local'))?.balance).toBe(5);
});

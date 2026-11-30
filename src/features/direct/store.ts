import { progressDb } from '../../db/progressDb';
import { todayStr } from '../../lib/dates';
import { questions, practiceQuestions as allQuestions, questionForMode, canonicalQuestionId, selectPracticeVariant, sessionMode, acceptsChoice, assessAnswer, normalizeAnswer, REVISION, validGroup, templateGroup } from './model';
import type { CustomGroup, DirectSession, DirectAttempt, PracticeMode, UnitKey } from './model';
import { contentDb } from '../../db/contentDb';
import { orderPracticeScope } from './practiceOrder';
import { awardAnswer, rewardTables } from '../rewards/store';
import { directRoundId } from '../rewards/model';
import { directRewardWord, directChallenge } from '../rewards/directScope';

export async function startScopeSession(scopeQuestionIds: string[], title: string, groupId?: string, mode: PracticeMode = 'basic') {
  const attempts = await progressDb.directAttempts.toArray();
  return createPracticeSession(orderPracticeScope(scopeQuestionIds, attempts, mode), title, groupId, scopeQuestionIds, mode, attempts);
}

function createPracticeSession(questionIds: string[], title: string, groupId: string | undefined, scope: string[], mode: PracticeMode, attempts: DirectAttempt[]) {
  const key = (id: string) => questionForMode(canonicalQuestionId(id), mode);
  const selected = new Map([...new Set(questionIds.map(key))].map(id => [id, selectPracticeVariant(id, attempts)]));
  const snapshotScope = [...new Set(scope.map(key))].map(id => selected.get(id) ?? questionForMode(scope.find(s => key(s) === id)!, mode));
  return startSession([...selected.values()], title, groupId, snapshotScope, mode);
}

export async function startReviewSession(questionIds: string[], title = '教材練習', groupId?: string, scope = questionIds, mode: PracticeMode = 'basic') {
  return createPracticeSession(questionIds, title, groupId, scope, mode, await progressDb.directAttempts.toArray());
}

export async function importWordGroup(wordIds: string[], name: string, groupId?: string) {
  if (!wordIds.length || (await contentDb.words.bulkGet(wordIds)).some(w => !w)) throw new Error('部分字卡目前無法使用，請重新預覽。');
  return progressDb.transaction('rw', progressDb.customGroups, async () => {
    const current = groupId ? await progressDb.customGroups.get(groupId) : undefined;
    if (groupId && !current) throw new Error('找不到要加入的群組，請重新選擇。');
    const group: CustomGroup = current ?? { id: crypto.randomUUID(), name: name.trim(), itemIds: [], wordIds: [], templateId: null, templateRevision: null, updatedAt: Date.now() };
    const merged = { ...group, wordIds: [...new Set([...(group.wordIds ?? []), ...wordIds])] };
    await saveGroup(merged);
    return merged;
  });
}

export async function saveGroup(group: CustomGroup) {
  if (!validGroup(group)) throw new Error('群組名稱或項目無效，尚未儲存。');
  await progressDb.customGroups.put({ ...group, updatedAt: Date.now() });
}

/** 重開教材單元保留既有編輯；交易防止同時點選／跨分頁重複建立。 */
export async function getOrCreateTemplateGroup(unit: UnitKey, level?: string) {
  const template = templateGroup(unit, level);
  return progressDb.transaction('rw', progressDb.customGroups, async () => {
    const existing = await progressDb.customGroups.filter(group => group.templateId === template.templateId).first();
    if (existing) return { group: existing, added: false };
    await saveGroup(template);
    return { group: template, added: true };
  });
}

export async function startSession(questionIds = questions.map(q => q.questionId), title = '新情境練習', groupId?: string, scopeQuestionIds = questionIds, mode: PracticeMode = 'basic') {
  questionIds = questionIds.map(id => questionForMode(id, mode));
  scopeQuestionIds = scopeQuestionIds.map(id => questionForMode(id, mode));
  if (!questionIds.length || new Set(questionIds).size !== questionIds.length || questionIds.some(id => !allQuestions.some(q => q.questionId === id))) throw new Error('題目清單無效');
  if (new Set(scopeQuestionIds).size !== scopeQuestionIds.length || questionIds.some(id=>!scopeQuestionIds.includes(id)) || scopeQuestionIds.some(id=>!allQuestions.some(q=>q.questionId===id))) throw new Error('練習範圍無效');
  const session: DirectSession = { id: crypto.randomUUID(), questionIds:[...questionIds], scopeQuestionIds:[...scopeQuestionIds], index: 0, choices: {}, lookups: {}, startedAt: Date.now(), updatedAt: Date.now(), revision: REVISION, title, ...(groupId ? {groupId} : {}) };
  await progressDb.transaction('rw', progressDb.directSessions, async () => {
    const latest = await progressDb.directSessions.orderBy('updatedAt').last();
    session.updatedAt = Math.max(Date.now(), (latest?.updatedAt ?? 0) + 1);
    await progressDb.directSessions.add(session);
  });
  return session;
}
export async function startGroupSession(groupId: string) {
  const group = await progressDb.customGroups.get(groupId);
  if (!group || !validGroup(group) || !group.itemIds.length) throw new Error('群組沒有可練習的項目');
  const ids = group.itemIds.map(id=>allQuestions.find(q=>q.learningItemId===id)?.questionId);
  if (ids.some(id=>!id)) throw new Error('群組部分項目尚未有題目');
  return startReviewSession(ids as string[],group.name,group.id);
}
export async function updateQuestion(sessionId: string, questionId: string, change: { choice?: string; lookup?: string }) {
  await progressDb.transaction('rw', [progressDb.directSessions, progressDb.directAttempts], async () => {
    const s = await progressDb.directSessions.get(sessionId);
    if (!s || s.revision !== REVISION || s.questionIds[s.index] !== questionId || await progressDb.directAttempts.get(`${sessionId}:${questionId}`)) return;
    const q = allQuestions.find(q=>q.questionId===questionId);
    if (q && change.choice !== undefined && (acceptsChoice(q,change.choice) || !q.options.length && change.choice === '')) s.choices[questionId] = change.choice;
    if (change.lookup) s.lookups[questionId] = [...new Set([...(s.lookups[questionId] ?? []), change.lookup.toLowerCase()])];
    await progressDb.directSessions.put({ ...s, updatedAt: Date.now() });
  });
}
export async function submitAnswer(sessionId: string, questionId: string, rewards = false) {
  const rewardWord = rewards ? directRewardWord(questionId) : undefined;
    return progressDb.transaction('rw', [progressDb.directSessions, progressDb.directAttempts, ...(rewardWord ? rewardTables : [])], async () => {
    const s = await progressDb.directSessions.get(sessionId);
    const q = allQuestions.find(q => q.questionId === questionId);
    if (!s || !q || s.revision !== REVISION || s.questionIds[s.index] !== questionId || !acceptsChoice(q,s.choices[questionId])) throw new Error('請先填寫或選擇答案');
    const id = `${sessionId}:${questionId}`;
    if (await progressDb.directAttempts.get(id)) return;
    const lookedUpWords = [...(s.lookups[questionId] ?? [])];
    const last = await progressDb.directAttempts.orderBy('answeredAt').last();
    const choice = s.choices[questionId];
    const answerOutcome = assessAnswer(q, choice);
    const alternative = answerOutcome === 'alternative' ? q.acceptedAlternatives!.find(a => normalizeAnswer(a.answer) === normalizeAnswer(choice))! : undefined;
    const attempt: DirectAttempt = { id, sessionId, questionId, revision: REVISION, choice, correct: answerOutcome !== 'incorrect', answerOutcome, ...(alternative ? { alternativeReviewRef: alternative.reviewRef } : {}), firstAttempt: !(await progressDb.directAttempts.where('questionId').equals(questionId).count()), hintUsed: lookedUpWords.length > 0, lookedUpWords, answeredAt: Math.max(Date.now(), (last?.answeredAt ?? 0) + 1), schedulingApplied: false };
    attempt.houseGrowth = {kind: answerOutcome === 'target' && !attempt.hintUsed ? 'learning' : 'none', day: todayStr()};
    await progressDb.directAttempts.add(attempt);
    if (rewardWord) await awardAnswer({id:`answer:direct:${id}`,roundId:directRoundId(sessionId),word:rewardWord,
      correct:attempt.correct,source:'direct',referenceId:id,answeredAt:Date.now(),challenge:directChallenge(questionId)});
      return attempt;
  });
}
export async function nextQuestion(sessionId: string) {
  await progressDb.transaction('rw', [progressDb.directSessions, progressDb.directAttempts], async () => {
    const s = await progressDb.directSessions.get(sessionId);
    if (!s || !(await progressDb.directAttempts.get(`${sessionId}:${s.questionIds[s.index]}`))) return;
    await progressDb.directSessions.put({ ...s, index: s.index + 1, updatedAt: Date.now() });
  });
}

export async function switchPracticeMode(sessionId: string, mode: PracticeMode) {
  const current = await progressDb.directSessions.get(sessionId);
  if (!current || current.revision !== REVISION) throw new Error('找不到練習');
  if (sessionMode(current) === mode) return current;
  const ids = current.questionIds.map(id => questionForMode(id, mode));
  const scope = (current.scopeQuestionIds ?? current.questionIds).map(id => questionForMode(id, mode));
  const existing = await progressDb.directSessions.orderBy('updatedAt').filter(s => s.revision === REVISION && s.groupId === current.groupId && s.title === current.title && JSON.stringify(s.questionIds) === JSON.stringify(ids) && JSON.stringify(s.scopeQuestionIds ?? s.questionIds) === JSON.stringify(scope)).last();
  return existing ?? startSession(ids, current.title, current.groupId, scope, mode);
}

// Group membership is separate from word learning and immutable practice snapshots.
export async function deleteGroup(id: string) {
  return progressDb.transaction('rw', progressDb.customGroups, async () => {
    const group = await progressDb.customGroups.get(id);
    if (!group) throw new Error('群組已不存在');
    await progressDb.customGroups.delete(id);
    return group;
  });
}
export async function restoreGroup(group: CustomGroup) {
  if (!validGroup(group)) throw new Error('群組資料無效');
  await progressDb.customGroups.add(group);
}

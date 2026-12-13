// @vitest-environment happy-dom
import 'fake-indexeddb/auto';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { contentDb } from '../../db/contentDb';
import { progressDb } from '../../db/progressDb';
import { createComponentHarness } from '../../test/componentHarness';
import { startSession, updateQuestion } from './store';
import registry from './data/acceptedAlternativesLV3U02.json';
import DirectScreen from './DirectScreen';

let view: ReturnType<typeof createComponentHarness>;
beforeEach(async () => {
  await progressDb.delete(); await progressDb.open();
  await contentDb.delete(); await contentDb.open();
  await progressDb.settings.put({ key: 'answerFeedbackSound', value: false });
  vi.spyOn(HTMLElement.prototype, 'scrollIntoView').mockImplementation(() => {});
  view = createComponentHarness();
});
afterEach(async () => { await view.unmount(); vi.restoreAllMocks(); await progressDb.delete(); await contentDb.delete(); });
const button = (text: string) => [...view.container.querySelectorAll('button')].find(b => b.textContent === text);
const cases = registry.entries.flatMap(entry => [
  { ...entry, value: entry.answer, outcome: 'target', heading: '答對了', correct: true },
  { ...entry, value: entry.alternatives[0].answer, outcome: 'alternative', heading: '你的答案也成立', correct: true },
  { ...entry, value: 'zzzz', outcome: 'incorrect', heading: '這題答錯了，再練一次', correct: false },
]);

it.each(cases)('$targetWord displays and persists $outcome without calling a synonym wrong', async c => {
  const s = await startSession([c.questionId], '合成畫面測試', undefined, [c.questionId], 'advanced');
  await updateQuestion(s.id, c.questionId, { choice: c.value });
  const page = <MemoryRouter initialEntries={[`/practice/direct?session=${s.id}`]}><DirectScreen /></MemoryRouter>;
  await view.render(page);
  await view.waitFor(() => expect(button('確認答案')?.disabled).toBe(false));
  expect(view.container.textContent).toContain('已確認適用本句的同義詞也不算錯');
  expect(view.container.querySelector('.direct-answer-feedback')).toBeNull();
  await view.click(button('確認答案'));
  await view.waitFor(() => expect(view.container.querySelector('#direct-result-title')?.textContent).toBe(c.heading));
  expect((await progressDb.directAttempts.toArray())[0]).toMatchObject({ choice: c.value, answerOutcome: c.outcome, correct: c.correct });
  if (c.outcome === 'alternative') {
    expect(view.container.textContent).toContain('合理同義詞，不算錯。本題練習的目標詞是 ' + c.answer);
    expect(view.container.textContent).not.toContain('這題答錯了');
    const ledger = await progressDb.rewardLedger.toArray();
    await view.unmount(); view = createComponentHarness(); await view.render(page);
    await view.waitFor(() => expect(view.container.querySelector('#direct-result-title')?.textContent).toBe(c.heading));
    expect(await progressDb.directAttempts.count()).toBe(1);
    expect(await progressDb.rewardLedger.toArray()).toEqual(ledger);
  }
  await view.click(button('查看本輪結果'));
  await view.waitFor(() => expect(view.container.querySelector('.direct-score')).not.toBeNull());
  if (c.outcome === 'alternative') {
    expect(view.container.querySelector('.direct-score')?.textContent).toContain('1 / 1 題成立（其中 1 題為合理同義詞）');
    expect(button('重練錯題（1）')).toBeUndefined();
  } else if (!c.correct) expect(button('重練錯題（1）')).toBeDefined();
});

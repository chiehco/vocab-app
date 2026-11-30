// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, it } from 'vitest';
import { createComponentHarness } from '../../test/componentHarness';
import SemiGuidedWordBankPanel from './SemiGuidedWordBankPanel';
import type { WordBankContent } from './wordBankView';

// Synthetic UI fixture only; not approved instructional content.
const options = [
  { id: 'plan', pos: 'n./v.' }, { id: 'carefully', pos: 'adv.' },
  { id: 'careful', pos: 'adj.' }, { id: 'finish', pos: 'v.' },
  { id: 'time', pos: 'n.' }, { id: 'early', pos: 'adj./adv.' },
  { id: 'books', pos: 'n.' }, { id: 'learn', pos: 'v.' },
];
const answers = ['plan', 'carefully', 'careful', 'finish', 'time'];
const content: WordBankContent = {
  passage: 'They made a (1) ___, read it (2) ___, were (3) ___, tried to (4) ___ on (5) ___.',
  options,
  blanks: answers.map((answer, i) => ({ index: i + 1, answer, guideHint: 'hidden-hint',
    optionReviews: Object.fromEntries(options.map(o => [o.id, { correct: o.id === answer, reasonZh: `review-${i + 1}-${o.id}` }])) })),
  stages: [{ id: 'semi_guided', optionIds: options.map(o => o.id), feedback: 'after_blank',
    showPos: false, showBlankHints: false }],
};
let harness: ReturnType<typeof createComponentHarness>;
beforeEach(async () => {
  harness = createComponentHarness();
  await harness.render(<SemiGuidedWordBankPanel content={content} attemptKey="one" />);
});
afterEach(async () => { await harness.unmount(); });
const button = (selector: string) => harness.container.querySelector<HTMLButtonElement>(selector)!;
const action = (id: string) => button(`[data-action="${id}"]`);
const classify = (id: string, pos: string) => harness.click(button(`[data-classification="${id}"] [data-pos="${pos}"]`));
const select = (i: number) => harness.click(button(`[data-blank="${i}"]`));
const choose = (id: string) => harness.click(button(`[data-option="${id}"]`));
function expectClassificationHidden() {
  expect(harness.container.querySelector('[data-classification-feedback], [aria-label="詞性分類解析"]')).toBeNull();
  expect(harness.container.textContent).not.toContain('可接受詞性');
  expect(harness.container.textContent).not.toContain('hidden-hint');
}

it('allows wrong classifications, editing and clearing before unlocking five blanks', async () => {
  expect(harness.container.querySelectorAll('[data-classification]')).toHaveLength(8);
  expect(harness.container.querySelector('[data-blank], [data-option], [data-feedback], [data-score]')).toBeNull();
  expect(action('begin').disabled).toBe(true);
  await classify('plan', 'n.');
  await classify('plan', 'v.');
  expect(button('[data-classification="plan"] [data-pos="v."]').getAttribute('aria-pressed')).toBe('true');
  await harness.click(button('[data-classification="plan"] [data-action="clear-pos"]'));
  expect(button('[data-classification="plan"] [data-pos="v."]').getAttribute('aria-pressed')).toBe('false');
  for (const o of options) await classify(o.id, 'v.');
  expect(action('begin').disabled).toBe(false);
  expectClassificationHidden();
  await harness.click(action('begin'));
  expect(harness.container.querySelector('[data-classification]')).toBeNull();
  expect(harness.container.querySelectorAll('[data-blank]')).toHaveLength(5);
  expect(harness.container.querySelectorAll('[data-option]')).toHaveLength(8);
  expect(button('[data-option="carefully"]').textContent).toContain('你的分類：動詞');
  expect(action('submit').disabled).toBe(true);
  await choose('plan');
  expect(button('[data-option="plan"]').disabled).toBe(true);
  expect(harness.container.querySelector('[data-feedback="1"] li')).not.toBeNull();
  expectClassificationHidden();
  await choose('learn');
  expect(button('[data-option="plan"]').disabled).toBe(false);
  await harness.click(action('clear'));
  expect(button('[data-option="learn"]').disabled).toBe(false);
  expect(harness.container.querySelector('[data-feedback="1"]')).toBeNull();
  for (const [i, id] of answers.entries()) {
    await select(i + 1);
    await choose(id);
    expectClassificationHidden();
    expect(action('submit').disabled).toBe(i !== 4);
  }
  await harness.click(action('submit'));
  expect(harness.container.querySelector('[data-score]')?.textContent).toBe('首次作答答對 5 / 5 空');
  expect(harness.container.querySelectorAll('[data-feedback] li')).toHaveLength(40);
  expect(harness.container.querySelectorAll('[data-classification-feedback]')).toHaveLength(8);
  expect(harness.container.querySelector('[data-classification-feedback="plan"]')?.textContent).toContain('正確');
  expect(harness.container.querySelector('[data-classification-feedback="carefully"]')?.textContent).toContain('待訂正');
  expect(action('clear').disabled).toBe(true);
  await harness.click(action('restart'));
  expect(action('begin').disabled).toBe(true);
  expect(harness.container.querySelector('[data-score], [data-feedback]')).toBeNull();
  expectClassificationHidden();
  await classify('plan', 'v.');
  await harness.render(<SemiGuidedWordBankPanel content={content} attemptKey="two" />);
  expect(button('[data-classification="plan"] [data-pos="v."]').getAttribute('aria-pressed')).toBe('false');
});

it('rejects unsupported POS and incompatible stages, and recovers on a new key', async () => {
  const stage = content.stages[0];
  const invalid: WordBankContent[] = [
    { ...content, options: [{ ...options[0], pos: 'unknown' }, ...options.slice(1)] },
    { ...content, stages: [{ ...stage, showPos: true }] },
    { ...content, stages: [{ ...stage, showBlankHints: true }] },
    { ...content, stages: [{ ...stage, feedback: 'after_passage_submit' }] },
    { ...content, stages: [{ ...stage, optionIds: ['plan', 'time'] }] },
  ];
  for (const [i, candidate] of invalid.entries()) {
    await harness.render(<SemiGuidedWordBankPanel content={candidate} attemptKey={`invalid-${i}`} />);
    expect(harness.container.querySelector('[role="alert"]')?.textContent).toContain('暫時無法作答');
    expect(harness.container.querySelectorAll('[data-classification], [data-blank], [data-action]')).toHaveLength(0);
  }
  await harness.render(<SemiGuidedWordBankPanel content={content} attemptKey="recovered" />);
  expect(harness.container.querySelector('[role="alert"]')).toBeNull();
  expect(harness.container.querySelectorAll('[data-classification]')).toHaveLength(8);
  expectClassificationHidden();
});

it('keeps the first semi-guided passage score separate from correction and classification', async () => {
  for (const o of options) await classify(o.id, 'v.');
  await harness.click(action('begin'));
  await select(1);
  await choose('learn');
  expect(harness.container.querySelector('[data-feedback="1"]')?.textContent).toContain('正解：plan');
  expectClassificationHidden();
  await harness.click(action('clear'));
  expect(harness.container.querySelector('[data-feedback="1"]')).toBeNull();
  for (const [i, id] of answers.entries()) {
    await select(i + 1);
    await choose(id);
  }
  expect(harness.container.querySelector('[data-feedback="1"] summary')?.textContent).toContain('正確');
  expect(harness.container.querySelector('[data-score]')).toBeNull();
  await harness.click(action('submit'));
  expect(harness.container.querySelector('[data-score]')?.textContent).toBe('首次作答答對 4 / 5 空');
  expect(harness.container.querySelectorAll('[data-classification-feedback]')).toHaveLength(8);
  expect(harness.container.querySelector('[data-classification-feedback="carefully"]')?.textContent).toContain('待訂正');
  await harness.click(action('restart'));
  expect(harness.container.querySelector('[data-score], [data-feedback]')).toBeNull();
  for (const o of options) await classify(o.id, 'v.');
  await harness.click(action('begin'));
  for (const [i, id] of answers.entries()) {
    await select(i + 1);
    await choose(id);
  }
  await harness.click(action('submit'));
  expect(harness.container.querySelector('[data-score]')?.textContent).toBe('首次作答答對 5 / 5 空');
});

it('keeps a correct first semi-guided answer even if later changed to a distractor', async () => {
  for (const o of options) await classify(o.id, 'v.');
  await harness.click(action('begin'));
  for (const [i, id] of answers.entries()) {
    await select(i + 1);
    await choose(id);
  }
  await select(1);
  await choose('learn');
  expect(harness.container.querySelector('[data-feedback="1"] summary')?.textContent).toContain('錯誤');
  await harness.click(action('submit'));
  expect(harness.container.querySelector('[data-score]')?.textContent).toBe('首次作答答對 5 / 5 空');
});

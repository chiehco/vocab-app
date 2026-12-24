// @vitest-environment happy-dom
import 'fake-indexeddb/auto';
import { act } from 'react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { createComponentHarness } from '../../test/componentHarness';
import { contentDb } from '../../db/contentDb';
import { progressDb } from '../../db/progressDb';
import type { WordRecord } from '../../db/types';
import { RESUME_KEY } from '../modes/studyResume';
import ReviewedCardsScreen from './ReviewedCardsScreen';
import { studyExtensions } from './studyExtensions';
import pack from '../../../public/data/v1/sa-pack.json';

const words = pack.words.filter(w => ['love','lover','lovely','hate'].includes(w.word)) as WordRecord[];
const notes = pack.notes.filter(n => n.word === 'love');
const relations = pack.relations.filter(r => r.word === 'love');
let view: ReturnType<typeof createComponentHarness>;
const button = (text: string) => [...view.container.querySelectorAll('button')].find(b => b.textContent === text);
const mount = async () => {
  await view.render(<MemoryRouter initialEntries={['/textbook/LV1/23/cards?item=LV1-U23-60']}>
    <Routes><Route path="/textbook/LV1/:unit/cards" element={<ReviewedCardsScreen/>}/></Routes>
  </MemoryRouter>);
  await view.waitFor(() => expect(button('衍生字')).toBeDefined());
};

beforeEach(async () => {
  view = createComponentHarness();
  await contentDb.words.bulkPut(words);
  await contentDb.notes.bulkPut(notes);
  await contentDb.relations.bulkPut(relations);
});
afterEach(async () => {
  await view.unmount();
  await progressDb.settings.clear();
});

it('filters unreviewed and unrelated notes, ignores distractors and respects relation direction', () => {
  const rows = studyExtensions('love', [...relations, ...relations,
    {...relations[0], relatedWord:'unrelated',relationType:'exam_distractor'}],
    notes.map(n=>({...n,status:'draft'})), words);
  expect(rows.衍生字.map(x=>x.title).sort()).toEqual(['lovely','lover']);
  expect(rows.同反義.map(x=>x.title)).toEqual(['hate']);
  expect(rows.文法).toEqual([]);
  expect(studyExtensions('lover',relations,notes,words).衍生字).toEqual([]);
  expect(studyExtensions('hate',relations,notes,words).同反義[0].title).toBe('love');
  expect(studyExtensions('hate',relations,notes,words).片語).toEqual([]);
});

it('keeps the same illustration and sentence when switching, paging and collapsing extensions', async () => {
  await mount();
  const picture = view.container.querySelector('.study-art img');
  expect(picture?.getAttribute('src')).toContain('LV1-U23-60');
  expect(view.container.querySelectorAll('.study-options button')).toHaveLength(4);
  expect(view.container.querySelector('progress')?.value).toBe(60);
  expect(view.container.querySelector('progress')?.max).toBeGreaterThan(60);
  expect(view.container.querySelector('.vocab-meaning em')?.textContent).toBe('n./v.');
  expect(view.container.querySelector('.study-entry')).toBeNull();
  await view.click(button('片語'));
  const first = view.container.querySelector('.study-entry')?.textContent;
  await view.click(view.container.querySelector('[aria-label="下一頁片語"]'));
  expect(view.container.querySelector('.study-entry')?.textContent).not.toBe(first);
  await view.click(button('文法'));
  expect(view.container.querySelector('.study-entry')?.textContent).toContain('love to V');
  expect(view.container.querySelector('.study-art img')).toBe(picture);
  expect(view.container.querySelector('.study-sentence p')?.textContent).toBe('He loved the old town at first sight.');
  await view.click(button('文法'));
  expect(view.container.querySelector('.study-entry')).toBeNull();
});

it.each([
  ['word', 'cancel'],
  ['word', 'return'],
  ['image', 'cancel'],
  ['image', 'return'],
])('returns focus to the %s trigger on %s', async (entry, action) => {
  await mount();
  if (entry === 'word') await view.click(button('衍生字'));
  const trigger = entry === 'word'
    ? button('lover ↗')!
    : view.container.querySelector<HTMLButtonElement>('.study-art')!;
  trigger.focus();
  await view.click(trigger);

  const dialog = document.querySelector<HTMLDialogElement>('dialog[open]')!;
  const dismiss = dialog.querySelector<HTMLButtonElement>('.study-dismiss')!;
  // happy-dom does not move focus into a modal or translate Escape to cancel.
  dismiss.focus();
  expect(document.activeElement).toBe(dismiss);
  if (action === 'cancel') {
    await act(async () => {
      dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
    });
  } else {
    await view.click(dismiss);
  }
  expect(dialog.isConnected).toBe(false);
  expect(document.activeElement === trigger).toBe(true);
});

it('keeps the bookmark and open section when consulting another word, resets on next card', async () => {
  await mount();
  await view.click(button('衍生字'));
  await view.click(button('lover ↗'));
  await view.waitFor(() => expect(document.querySelector('dialog h1')?.textContent).toContain('lover'));
  const heading = document.querySelector('dialog h1')!;
  await act(async () => {
    for (const [type, clientX] of [['pointerdown', 220], ['pointermove', 80], ['pointerup', 80]] as const) {
      heading.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerType: 'touch', pointerId: 1, clientX }));
    }
  });
  expect(document.querySelector('dialog h1')).toBe(heading);
  expect(view.container.querySelector('.study-heading h2')?.textContent).toBe('love');
  await view.click(document.querySelector('.study-dismiss'));
  expect(document.querySelector('dialog')).toBeNull();
  expect(button('衍生字')?.getAttribute('aria-expanded')).toBe('true');
  expect((await progressDb.settings.get(RESUME_KEY))?.value).toMatchObject({href:'/textbook/LV1/23/cards?item=LV1-U23-60'});
  await view.click(button('收藏'));
  await view.waitFor(()=>expect(button('已收藏')?.getAttribute('aria-pressed')).toBe('true'));
  await view.click(button('隱藏中文'));
  expect(view.container.textContent).not.toContain('一見鍾情');
  await view.click(button('下一張 →'));
  expect(view.container.querySelector('.study-extension section')).toBeNull();
  expect(button('顯示中文')).toBeDefined();
  expect(button('已收藏')).toBeUndefined();
  expect(view.container.querySelector('progress')?.value).toBe(61);
  await view.click(button('上一張'));
  await view.waitFor(()=>expect(button('已收藏')?.getAttribute('aria-pressed')).toBe('true'));
});

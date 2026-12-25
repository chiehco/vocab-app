// @vitest-environment happy-dom
import 'fake-indexeddb/auto';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { createComponentHarness } from '../../test/componentHarness';
import { contentDb } from '../../db/contentDb';
import { progressDb } from '../../db/progressDb';
import type { WordRecord } from '../../db/types';
import pack from '../../../public/data/v1/sa-pack.json';
import { rememberStudy } from '../modes/studyResume';
import { textbookUnits, unitKey } from './textbookCatalog';
import TextbookScreen from './TextbookScreen';

// Card-state identities are covered elsewhere; here the page only has to show the hook's count.
const learned = vi.hoisted(() => ({ byKey: new Map<string, number>() }));
vi.mock('../../components/useUnitProgress', () => ({ useUnitProgress: () => learned.byKey }));

let view: ReturnType<typeof createComponentHarness>;
function Url() { const l = useLocation(); return <output data-testid="url">{l.pathname + l.search}</output>; }
const render = async (path: string) => {
  view = createComponentHarness();
  await view.render(<MemoryRouter initialEntries={[path]}><Routes>
    <Route path="/textbook" element={<><TextbookScreen /><Url /></>} />
    <Route path="/textbook/:level/:unit" element={<><TextbookScreen /><Url /></>} />
  </Routes></MemoryRouter>);
};
const link = (text: string) => [...view.container.querySelectorAll('a')].find(a => a.textContent?.includes(text));
const text = () => view.container.textContent ?? '';
const unit = (level: string, n: number) => textbookUnits.find(u => u.level === level && u.unit === n && u.publisher === 'ivy')!;

beforeEach(async () => {
  learned.byKey = new Map();
  await progressDb.delete(); await progressDb.open(); await contentDb.delete(); await contentDb.open();
  await contentDb.words.bulkPut(pack.words as unknown as WordRecord[]);
});
afterEach(async () => { await view?.unmount(); await progressDb.delete(); await contentDb.delete(); });

it('starts at the first card with the unit’s own cover when there is no bookmark', async () => {
  await render('/textbook/LV1/23');
  expect(view.container.querySelector('h1')?.textContent).toBe('Unit 23');
  expect(link('看字卡')?.getAttribute('href')).toBe('/textbook/LV1/23/cards');
  expect(link('繼續第')).toBeUndefined();
  expect(view.container.querySelector('.unit-detail-cover img')?.getAttribute('src')).toContain('LV1-U23-');
  expect(link('選單元')?.getAttribute('href')).toBe('/textbook?level=LV1');
  expect(link('全部單字')?.getAttribute('href')).toBe('/modes/words');
});

it('continues only this unit’s bookmark and keeps a start-over link', async () => {
  const href = '/textbook/LV1/23/cards?item=LV1-U23-60';
  await rememberStudy({ href, title: 'LV1 Unit 23', position: 60, total: 109 });
  await render('/textbook/LV1/23');
  await view.waitFor(() => expect(link('繼續第 60／109 張')?.getAttribute('href')).toBe(href));
  expect(link('從頭看')?.getAttribute('href')).toBe('/textbook/LV1/23/cards');
  expect(link('看字卡')).toBeUndefined();
  await view.unmount();

  await render('/textbook/LV1/24');
  await view.waitFor(() => expect(link('看字卡')?.getAttribute('href')).toBe('/textbook/LV1/24/cards'));
  expect(link('繼續第')).toBeUndefined();
});

it('resumes a vocabulary-reader bookmark for a full unit', async () => {
  const href = '/vocabulary?level=LV4&unit=17&item=' + encodeURIComponent((await import('../direct/model')).findUnit(17, 'LV4')!.items.filter(i => i.kind === 'vocabulary')[2].learningItemId);
  await rememberStudy({ href, title: 'LV4 Unit 17', position: 3, total: 3 });
  await render('/textbook/LV4/17');
  await view.waitFor(() => expect(link('繼續第 3／')?.getAttribute('href')).toBe(href));
  expect(link('從頭看')?.getAttribute('href')).toBe('/vocabulary?level=LV4&unit=17');
  expect(link('Unit 17 城鎮試玩')?.getAttribute('href')).toBe('/town/LV4/17');
});

it.each([
  [0, (total: number) => `已學 0／${total} 詞`],
  [5, (total: number) => `已學 5／${total} 詞`],
  [Infinity, (total: number) => `已學完 ${total} 詞`],
])('shows %s learned words consistently with the picker tiles', async (count, expected) => {
  const u = unit('LV4', 2);
  const total = u.wordIds.length;
  learned.byKey = new Map([[unitKey(u), Math.min(count, total)]]);
  await render('/textbook/LV4/2');
  expect(text()).toContain(expected(total));
  const bar = view.container.querySelector<HTMLProgressElement>('progress[aria-label="單元學習進度"]')!;
  expect(bar.max).toBe(total); expect(bar.value).toBe(Math.min(count, total));
});

it('shows a compact book icon instead of an empty image frame when the unit has no illustration', async () => {
  await render('/textbook/LV5/3');
  const cover = view.container.querySelector('.unit-detail-cover')!;
  expect(cover.classList.contains('book-cover-empty')).toBe(true);
  expect(cover.querySelector('img')).toBeNull();
  expect(cover.getAttribute('aria-hidden')).toBe('true');
});

it('returns to the same publisher and level from the header', async () => {
  await render('/textbook/LIVEABC_BASIC/3?pub=liveabc&level=LIVEABC_BASIC');
  const back = link('選單元')!;
  expect(back.getAttribute('href')).toContain('pub=liveabc');
  await view.click(back);
  expect(view.container.querySelector('[data-testid=url]')?.textContent).toContain('level=LIVEABC_BASIC');
  expect(view.container.querySelectorAll('.unit-tile')).toHaveLength(7);
});

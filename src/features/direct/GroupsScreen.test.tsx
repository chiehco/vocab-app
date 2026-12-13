// @vitest-environment happy-dom
import 'fake-indexeddb/auto';
import { act } from 'react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { contentDb } from '../../db/contentDb';
import { progressDb } from '../../db/progressDb';
import type { WordRecord } from '../../db/types';
import { createComponentHarness } from '../../test/componentHarness';
import bootstrap from '../../../public/data/v1/sa-pack.json';
import GroupsScreen from './GroupsScreen';
import { saveGroup } from './store';

let view: ReturnType<typeof createComponentHarness>;
function Screen() {
  const location = useLocation();
  return <><output data-testid="url">{location.search}</output><GroupsScreen /></>;
}
function button(text: string) {
  return [...view.container.querySelectorAll('button')].find(button => button.textContent === text);
}
function tile(title: string) {
  return [...view.container.querySelectorAll('.unit-tile')].find(tile => tile.querySelector('strong')?.textContent === title);
}

beforeEach(async () => {
  await progressDb.delete(); await progressDb.open();
  await contentDb.delete(); await contentDb.open();
  await contentDb.words.bulkPut(bootstrap.words as WordRecord[]);
  view = createComponentHarness();
});
afterEach(async () => { await view.unmount(); await progressDb.delete(); await contentDb.delete(); });

it.each([['LV3', 'Unit 01'], ['LV4', 'Unit 17']])('%s: creating, returning and selecting the same unit opens the edited group', async (level, title) => {
  await view.render(<MemoryRouter initialEntries={['/groups?create=1']}><Screen /></MemoryRouter>);
  await view.waitFor(() => { expect(button(level)).toBeDefined(); });
  await view.click(button(level));
  await view.click(tile(title));
  await view.waitFor(() => { expect(view.container.querySelector('h1')?.textContent).toContain(level); });
  expect(view.container.querySelector('[role="status"]')?.textContent).toContain('已建立');
  const [group] = await progressDb.customGroups.toArray();
  expect(group).toBeDefined();
  await act(async () => { await saveGroup({ ...group, name: '我的單元編輯', itemIds: group.itemIds.slice(1).reverse() }); });
  const edited = await progressDb.customGroups.get(group.id);
  await view.click(view.container.querySelector('a[href="/groups"]'));
  await view.waitFor(() => { expect(view.container.querySelector('h1')?.textContent).toBe('我的群組'); });
  await view.click(tile(title));
  await view.waitFor(() => {
    expect(view.container.querySelector('h1')?.textContent).toBe('我的單元編輯');
    expect(view.container.querySelector('[data-testid="url"]')?.textContent).toBe(`?group=${group.id}`);
    expect(view.container.querySelector('[role="status"]')?.textContent).toContain('沒有重複新增或覆蓋內容');
  });
  expect(await progressDb.customGroups.count()).toBe(1);
  expect(await progressDb.customGroups.get(group.id)).toEqual(edited);
});

it('shows the reviewed U21 diary usage in a saved group without rewriting its source', async () => {
  const id = 'u21-diary-review';
  await saveGroup({
    id, name: 'U21 diary review', itemIds: ['LI-LV3U21-G012', 'LI-LV3U20-G023'],
    templateId: null, templateRevision: null, updatedAt: Date.now(),
  });
  const before = await progressDb.customGroups.get(id);
  await view.render(<MemoryRouter initialEntries={['/groups?group=' + id]}><Screen /></MemoryRouter>);
  await view.waitFor(() => {
    const details = [...view.container.querySelectorAll('.direct-items details')];
    expect(details).toHaveLength(2);
    expect(details[0].querySelector('summary')?.textContent).toContain('keep a diary（持續記日記）');
    expect(details[0].querySelector('p')?.textContent).toBe('write a diary 也見於英語。若指寫一則日記，可用 write a diary entry。');
    expect(details[1].querySelector('p')?.textContent).toBe('教材用法標記；例句與教材題目尚未提供。');
  });
  expect(await progressDb.customGroups.get(id)).toEqual(before);
});

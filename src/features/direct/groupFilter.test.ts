import { expect, it } from 'vitest';
import { filterGroups } from './groupFilter';
import { learningItems, type CustomGroup } from './model';

const cases = [
  ['LV1', 'LI-LV1U16-V001'],
  ['LV2', 'LI-LV2U27-V001'],
  ['LV3', 'LI-LV3U02-permit'],
  ['LV4', 'LI-LV4U19-immigrate'],
  ['LV5', 'LI-LV5U01-V001'],
  ['LV6', 'LI-LV6U01-V001'],
  ['LIVEABC_BASIC', 'LI-LIVEABC_BASICU01-V001'],
] as const;

it.each(cases)('searches a custom group by its actual curriculum level (%s)', (level, id) => {
  const item = learningItems.find(row => row.learningItemId === id);
  expect(item?.displayWord).toBeTruthy();
  const group: CustomGroup = {
    id: 'synthetic-group', name: '自訂群組', itemIds: [id],
    templateId: null, templateRevision: null, updatedAt: 1,
  };
  const before = JSON.stringify(group);
  const search = (query: string, selectedLevel = 'all') =>
    filterGroups([group], [], query, 'curriculum', 'recent', selectedLevel);
  expect(search(level + ' ' + item!.displayWord)).toEqual([group]);
  expect(search('', level)).toEqual([group]);
  expect(search(item!.displayWord!)).toEqual([group]);
  for (const [other] of cases) {
    if (other === level) continue;
    expect(search(other)).toEqual([]);
    expect(search('', other)).toEqual([]);
  }
  expect(JSON.stringify(group)).toBe(before);
});

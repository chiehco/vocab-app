import { readFileSync } from 'node:fs';
import { expect } from 'vitest';
import proof from '../../../docs/issue60/w1/lv3-existing-card-links.json';
import { beforeLV4PublishedText } from '../direct/lv4Published.testSupport';

type Item = { learningItemId: string; kind: string; officialWordId: string | null };

// The artwork release must preserve its original membership. Rebuild today's
// order separately, adding only the explicitly linked vocabulary rows.
export function expectedPracticeIds(level: string, unit: number, baseline: string[]) {
  const links = proof.links.filter(link => level === 'LV3' && link.unit === unit);
  if (!links.length) return baseline;
  const path = 'src/features/direct/curriculumLV3Unit' + unit + '.json';
  const raw = readFileSync(path, 'utf8').replaceAll('\r\n', '\n');
  const items: Item[] = JSON.parse(beforeLV4PublishedText(path, raw)).learningItems;
  const ids = () => [...new Set(items.flatMap(item =>
    item.kind === 'vocabulary' && item.officialWordId ? [item.officialWordId] : []))];
  expect(ids(), path).toEqual(baseline);
  for (const { item, wordId } of links) {
    const matches = items.filter(row => row.learningItemId === item);
    expect(matches, item).toMatchObject([{ kind: 'vocabulary', officialWordId: null }]);
    matches[0].officialWordId = wordId;
  }
  const current = ids();
  expect(current, path).toHaveLength(baseline.length + links.length);
  return current;
}

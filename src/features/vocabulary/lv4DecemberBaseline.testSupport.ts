import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect } from 'vitest';
import { beforeSharedU21PracticeIds, beforeSharedU21Text } from '../direct/lv4Published.testSupport';
import { unitsFor } from './textbookCatalog';

interface DecemberBaseline {
  protectedSourceLfHashes: Record<string, string>;
  practiceBaseline: { unit: number; wordIds: string[] }[];
}

// These card approvals share the same dictionary checkpoint. Keep each manifest's
// own hashes and ordered practice IDs, undoing only authenticated later changes.
export function expectDecemberBaseline(proof: DecemberBaseline) {
  for (const [path, expected] of Object.entries(proof.protectedSourceLfHashes)) {
    const current = readFileSync(path, 'utf8').replaceAll('\r\n', '\n');
    const original = beforeSharedU21Text(path, current);
    expect(createHash('sha256').update(original).digest('hex'), path).toBe(expected);
  }
  const units = unitsFor({ track: '7000', publisher: 'ivy', volume: 'LV4' });
  for (const row of proof.practiceBaseline) {
    const current = units.find(unit => unit.unit === row.unit)!.wordIds;
    expect(beforeSharedU21PracticeIds(row.unit, current)).toEqual(row.wordIds);
  }
}

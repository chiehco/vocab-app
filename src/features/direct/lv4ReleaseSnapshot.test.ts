import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import proof from '../../../docs/lv4-releases-20261122/U03.json';
import { beforeLV4LaterUnitsText, lv4ReleaseSnapshot } from './lv4Published.testSupport';

const path = 'public/data/v1/meta.json';
const raw = readFileSync(path, 'utf8').replaceAll('\r\n', '\n');

it.each([['nextPartial', 25], ['decemberMapping', 27]] as const)(
  'matches both single-file checkpoints for %s and rejects a changed second input',
  (release, unit) => {
    const after = beforeLV4LaterUnitsText(path, raw, unit);
    const before = beforeLV4LaterUnitsText(path, after, unit - 1);
    expect(before).not.toBe(after);
    const input = { untouched: 'unchanged', [path]: raw };
    const expected = { untouched: { before: 'unchanged', after: 'unchanged' }, [path]: { before, after } };
    const first = lv4ReleaseSnapshot(release, input);
    expect(first).toEqual(expected);
    expect(() => lv4ReleaseSnapshot(release, { ...input, [path]: raw + ' ' })).toThrow(/complete file drift/);
    expect(lv4ReleaseSnapshot(release, input)).toEqual(expected);
    expect(input[path]).toBe(raw);
  },
);

it('checks every proof again after capturing the inputs, even on cache hits', () => {
  const docs = { [path]: raw };
  const original = proof.scope;
  const expected = lv4ReleaseSnapshot('nextPartial', docs);
  try {
    const changed = { get [path]() {
      proof.scope += ' drift';
      return raw;
    } };
    expect(() => lv4ReleaseSnapshot('nextPartial', changed)).toThrow(/manifest drift/);
  } finally {
    proof.scope = original;
  }
  expect(lv4ReleaseSnapshot('nextPartial', docs)).toEqual(expected);
});

it('rejects non-string objects without running a conversion during projection', () => {
  let invoked = false;
  const value = { toString() { invoked = true; return raw; } };
  expect(() => lv4ReleaseSnapshot('nextPartial', { [path]: value as unknown as string })).toThrow(/expected LV4 source text/);
  expect(invoked).toBe(false);
});

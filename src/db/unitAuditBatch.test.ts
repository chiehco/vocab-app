import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { it } from 'vitest';
import firstUnit from '../../docs/unit-audit-20261105/LV1-U01-patches.json';
import { beforeUnitAudit, beforeUnitAuditDatasets } from './unitAudit.testSupport';

const audit = firstUnit.patches.find(p => p.dataset === 'examples')!;
const examples: Record<string, unknown>[] = JSON.parse(readFileSync('public/data/v1/examples.json', 'utf8'));
const row = examples.find(r => r[audit.key] === audit.id)!;

it('applies the earlier correction and returns independent data for every collection', () => {
  const input = { hooks: [{ nested: ['original'] }], examples: [row] };
  const saved = structuredClone(input);
  const result = beforeUnitAuditDatasets(input);
  assert.deepEqual(result.examples, beforeUnitAudit('examples', input.examples));
  assert.notDeepEqual(result.examples, input.examples);
  assert.deepEqual(result.hooks, input.hooks);
  (result.hooks[0] as { nested: string[] }).nested.push('changed');
  assert.deepEqual(input, saved);
});

it('rejects duplicate audited identities in a later dataset and recovers on a fresh call', () => {
  const input = { notes: [], examples: [row, row] };
  const saved = structuredClone(input);
  assert.throws(() => beforeUnitAuditDatasets(input), /duplicate/);
  assert.deepEqual(input, saved);
  assert.deepEqual(beforeUnitAuditDatasets({ notes: [], examples: [] }), { notes: [], examples: [] });
});

it.each(['meta', 'sa-pack', 'words.json'])('cannot route %s through the row-only helper', name => {
  assert.throws(() => beforeUnitAuditDatasets({ [name]: [] }), /expected row dataset name/);
});

it('rejects executable inputs without reading any getter', () => {
  let invoked = false;
  const row = { get value() { invoked = true; return 'bad'; } };
  assert.throws(() => beforeUnitAuditDatasets({ examples: [row] }), /accessor/);
  assert.equal(invoked, false);
});

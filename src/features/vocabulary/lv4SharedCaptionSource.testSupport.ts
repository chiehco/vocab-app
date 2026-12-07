import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import proof from '../../../docs/lv4-releases-20261207/shared-image-caption-context.json';

const hash = (value: string) => createHash('sha256').update(value).digest('hex');

export function validateSharedCaptionSourceProof(value: unknown = proof) {
  assert.equal(hash(JSON.stringify(value)), '67a72a495a21a2ebe9ffbc2fc282413b5896bbf9f7997c6bcf237d5ba02e6493', 'Immutable shared-caption source proof drift');
}

// Reconstruct the exact authenticated source used by historical LV3 guards.
// Neither those sealed baselines nor their protected file domains are changed.
export function beforeSharedCaptionSource(path: string, value: string) {
  validateSharedCaptionSourceProof();
  const row = proof.files.find(file => file.path === path);
  assert.ok(row, 'Unrecorded shared-caption source path');
  assert.equal(hash(value), row.afterLfSha256, 'Unrecorded shared-caption source drift');
  assert.equal(value, row.afterText, 'Unrecorded shared-caption source bytes');
  assert.equal(hash(row.beforeText), row.beforeLfSha256, 'Historical shared-caption source proof drift');
  return row.beforeText;
}

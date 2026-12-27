// The owner's decision pins JSON.stringify(fixture), including its original status.
// Keep the evidence outside the caller's data. Changes to this record need review.
const artExhibition = Object.freeze({
  fixtureId: 'ORIG-CLOZE-LV4U19-ART-001',
  reviewedSha256: '18daf7f14075bc6519e6ceb814328753fb863b44f5077cb9c9e34504e636ba74',
  reviewRef: 'https://github.com/chiehco/vocab-app/pull/86#issuecomment-7661185127',
  sourceBlob: 'c89a41d34ebd97cd8c67ef43832b933dc681c60d',
});

// Pin the exact current curriculum after #216. The candidate and its recorded
// sourceBlob stay unchanged. The regression test restores the original source
// by undoing only the six unrelated supplemental links.
const curriculumSha256 = 'd20e1fd42a29d74efb52921828b63728fbf3fd81ae14a1772e6341f7e596d2e2';

async function sha256(text: string) {
  const bytes = new TextEncoder().encode(text);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Verify the exact compact JSON snapshots, never a caller-supplied approval flag.
 * The caller must supply the current curriculum from the repository and keep
 * using these same immutable strings. A match identifies the recorded revision
 * only. It does not publish content, change its status or expose an answer key.
 */
export async function checkUnitClozeRevision(candidateJson: string, curriculumJson: string) {
  const candidateMismatch = { ok: false, reason: 'candidate-mismatch' } as const;
  const curriculumMismatch = { ok: false, reason: 'curriculum-mismatch' } as const;
  if (typeof candidateJson !== 'string' || !candidateJson) return candidateMismatch;
  if (typeof curriculumJson !== 'string' || !curriculumJson) return curriculumMismatch;
  try {
    if (await sha256(candidateJson) !== artExhibition.reviewedSha256) return candidateMismatch;
    if (await sha256(curriculumJson) !== curriculumSha256) return curriculumMismatch;
    return { ok: true, evidence: artExhibition } as const;
  } catch {
    return { ok: false, reason: 'verification-unavailable' } as const;
  }
}

export async function verifyUnitClozeRevision(candidateJson: string, curriculumJson: string) {
  const result = await checkUnitClozeRevision(candidateJson, curriculumJson);
  return result.ok ? result.evidence : null;
}

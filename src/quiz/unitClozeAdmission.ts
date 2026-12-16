// The owner's decision pins JSON.stringify(fixture), including its original status.
// Keep the evidence outside the caller's data. Changes to this record need review.
const artExhibition = Object.freeze({
  fixtureId: 'ORIG-CLOZE-LV4U19-ART-001',
  reviewedSha256: '18daf7f14075bc6519e6ceb814328753fb863b44f5077cb9c9e34504e636ba74',
  reviewRef: 'https://github.com/chiehco/vocab-app/pull/86#issuecomment-7661185127',
  sourceBlob: 'c89a41d34ebd97cd8c67ef43832b933dc681c60d',
});

// SHA-256 of JSON.stringify(curriculumLV4Unit19) at sourceBlob. This checks the
// imported curriculum independently of the blob ID stated inside the fixture.
const curriculumSha256 = 'df040c2a8a2e50c2b8ddb620ee03ee6012cecf4c3dd9094fb1c522be3be15657';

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
export async function verifyUnitClozeRevision(candidateJson: string, curriculumJson: string) {
  if (typeof candidateJson !== 'string' || !candidateJson ||
      typeof curriculumJson !== 'string' || !curriculumJson) return null;
  try {
    if (await sha256(candidateJson) !== artExhibition.reviewedSha256) return null;
    if (await sha256(curriculumJson) !== curriculumSha256) return null;
    return artExhibition;
  } catch {
    return null;
  }
}

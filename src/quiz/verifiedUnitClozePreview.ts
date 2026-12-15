import curriculum from '../features/direct/curriculumLV4Unit19.json';
import { checkUnitClozeRevision } from './unitClozeAdmission';
import { openUnitClozePreview } from './unitClozePreview';

const messages = {
  'verification-unavailable': '瀏覽器無法核對版本。請使用 HTTPS 或 localhost 開啟預覽後再試。',
  'candidate-mismatch': '短文與已確認的版本不符。請重新載入原稿。',
  'curriculum-mismatch': '教材版本與這篇短文不符。請確認單元教材版本後再試。',
  'invalid-preview': '無法讀取這篇短文的題目。請檢查題目格式。',
};

// Preview only. Never reopen an editable source after asynchronous verification.
// The original draft status is part of the digest and grants no publication rights.
export async function tryOpenVerifiedUnitClozePreview(candidateJson: string) {
  const check = await checkUnitClozeRevision(candidateJson, JSON.stringify(curriculum));
  if (check.ok === false) {
    return { ok: false, reason: check.reason, message: messages[check.reason] } as const;
  }
  const snapshot: unknown = JSON.parse(candidateJson);
  const attempt = openUnitClozePreview(snapshot);
  if (!attempt || attempt.view().id !== check.evidence.fixtureId) {
    return { ok: false, reason: 'invalid-preview', message: messages['invalid-preview'] } as const;
  }
  return { ok: true, attempt } as const;
}

export async function openVerifiedUnitClozePreview(candidateJson: string) {
  const result = await tryOpenVerifiedUnitClozePreview(candidateJson);
  return result.ok ? result.attempt : null;
}

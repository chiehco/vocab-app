import curriculum from '../features/direct/curriculumLV4Unit19.json';
import { verifyUnitClozeRevision } from './unitClozeAdmission';
import { openUnitClozePreview } from './unitClozePreview';

// Preview only. Never reopen an editable source after asynchronous verification.
// The original draft status is part of the digest and grants no publication rights.
export async function openVerifiedUnitClozePreview(candidateJson: string) {
  const evidence = await verifyUnitClozeRevision(candidateJson, JSON.stringify(curriculum));
  if (!evidence) return null;
  const snapshot: unknown = JSON.parse(candidateJson);
  const attempt = openUnitClozePreview(snapshot);
  return attempt?.view().id === evidence.fixtureId ? attempt : null;
}

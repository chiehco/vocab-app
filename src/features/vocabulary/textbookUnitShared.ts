import { useLiveQuery } from 'dexie-react-hooks';
import { progressDb } from '../../db/progressDb';
import { findUnit } from '../direct/model';
import { isStudyResume, RESUME_KEY, resolveStudyBookmark, type StudyResume } from '../modes/studyResume';
import { approvedCurriculumItem } from './approvedCurriculum';
import images from './lv1ReviewedImages.json';
import { textbookPath, type TextbookUnit } from './textbookCatalog';

// Only use illustrations available through this unit's own study cards.
function coverPath(u: TextbookUnit) {
  if (u.partial) return images.find(card => card.unit === u.unit)?.illustration.path;
  const source = findUnit(u.unit, u.level);
  for (const item of source?.items ?? []) {
    if (item.kind !== 'vocabulary') continue;
    const image = item.illustration ?? (item.displayWord && approvedCurriculumItem(item.learningItemId)?.illustration);
    if (image) return image.path;
  }
}

// Catalog entries are immutable. Progress updates need not rescan a whole book.
const covers = new WeakMap<TextbookUnit, string | undefined>();
export function unitCoverPath(u: TextbookUnit) {
  if (!covers.has(u)) covers.set(u, coverPath(u));
  return covers.get(u);
}

/** Where a unit's cards start: reviewed picture cards for LV1 partial units, otherwise the vocabulary reader. */
export const unitCardsPath = (u: TextbookUnit) =>
  u.partial ? `${textbookPath(u.level, u.unit)}/cards` : `/vocabulary?level=${u.level}&unit=${u.unit}`;

export interface TextbookBookmark { bookmark: StudyResume; volume: string | null; unit: number; partial: boolean }

/** The last textbook card the learner opened, validated against current content. Other bookmark kinds are ignored. */
export async function lastTextbookCard(): Promise<TextbookBookmark | undefined> {
  const saved = (await progressDb.settings.get(RESUME_KEY))?.value;
  if (!isStudyResume(saved)) return;
  const url = new URL(saved.href, 'https://local.invalid');
  const partial = url.pathname.match(/^\/textbook\/LV1\/(\d+)\/cards$/);
  if (!partial && url.pathname !== '/vocabulary') return;
  const bookmark = await resolveStudyBookmark(saved);
  if (!bookmark) return;
  return {
    bookmark,
    volume: partial ? 'LV1' : url.searchParams.get('level'),
    unit: Number(partial?.[1] ?? url.searchParams.get('unit')),
    partial: !!partial,
  };
}

export const bookmarkUnit = (last: TextbookBookmark | undefined, units: TextbookUnit[]) =>
  last ? units.find(u => u.level === last.volume && u.unit === last.unit && u.partial === last.partial) : undefined;

/** The saved bookmark and, when it belongs to one of `units`, that unit. */
export function useTextbookResume(units: TextbookUnit[]) {
  const last = useLiveQuery(lastTextbookCard, []);
  const unit = bookmarkUnit(last, units);
  return unit && last ? { unit, bookmark: last.bookmark } : undefined;
}

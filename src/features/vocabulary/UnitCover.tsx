import { StudyIcon } from './StudyControls';
import { unitCoverPath } from './textbookUnitShared';
import type { TextbookUnit } from './textbookCatalog';
import './textbook-unit.css';

/** The unit's own first illustration, or a book icon when it has none. Decorative: the title names the unit. */
export function UnitCover({ unit, className = '', size = 108, eager = false }: {
  unit: TextbookUnit; className?: string; size?: number; eager?: boolean;
}) {
  const path = unitCoverPath(unit);
  return <span className={['book-cover', path ? '' : 'book-cover-empty', className].filter(Boolean).join(' ')} aria-hidden="true">
    {path ? <img src={import.meta.env.BASE_URL + path} width={size} height={size} loading={eager ? 'eager' : 'lazy'} alt="" />
      : <StudyIcon name="文法" />}
  </span>;
}

import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router-dom';
import { ScopePicker, UnitTiles } from '../../components/ScopePicker';
import { progressDb } from '../../db/progressDb';
import { findUnit } from '../direct/model';
import { isStudyResume, RESUME_KEY, resolveStudyBookmark } from '../modes/studyResume';
import { approvedCurriculumItem } from './approvedCurriculum';
import images from './lv1ReviewedImages.json';
import { StudyHeader, StudyIcon } from './StudyControls';
import { publisherName, trackInfo, unitRanges, unitTitle, volumeName, type TextbookScope, type TextbookUnit } from './textbookCatalog';
import './study-card.css';
import './textbook-picker.css';

interface Props {
  scope?: TextbookScope;
  units: TextbookUnit[];
  onChange: (scope: TextbookScope) => void;
  to: (unit: TextbookUnit) => string;
}

const tileDetail = (u: TextbookUnit) => u.partial ? `${u.count} 組圖句` : `${u.count} 個詞彙${u.usageCount ? ` · ${u.usageCount} 項用法` : ''}`;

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
function cover(u: TextbookUnit) {
  if (!covers.has(u)) covers.set(u, coverPath(u));
  const path = covers.get(u);
  return <span className="book-cover" aria-hidden="true">
    {path ? <img src={import.meta.env.BASE_URL + path} width="108" height="108" loading="lazy" alt="" />
      : <StudyIcon name="文法" />}
  </span>;
}

async function lastTextbookCard() {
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

function ResumeCard({ units }: { units: TextbookUnit[] }) {
  const last = useLiveQuery(lastTextbookCard, []);
  const unit = last && units.find(u => u.level === last.volume && u.unit === last.unit && u.partial === last.partial);
  if (!last || !unit) return null;
  return <Link className="book-resume" to={last.bookmark.href}>
    <span>繼續學習 · {unitTitle(unit)}</span>
    <small>第 {last.bookmark.position} / {last.bookmark.total} 張</small>
    <StudyIcon name="next" />
  </Link>;
}

function BookSummary({ scope, units }: { scope: TextbookScope; units: TextbookUnit[] }) {
  const ranges = unitRanges(units.map(u => u.unit));
  const partial = units.some(u => u.partial);
  const pad = (n: number) => String(n).padStart(2, '0');
  const numbers = ranges.map(([a,b]) => a === b ? pad(a) : `${pad(a)}–${pad(b)}`).join('、');
  return <div className="book-summary" aria-live="polite">
    <h2>{publisherName(scope.publisher)} {trackInfo(scope.track).label} · {volumeName(scope.volume)}</h2>
    <span>共 {units.length} 個單元</span>
    {(partial || ranges.length > 1) && <p>
      {partial && '部分單元僅提供已審閱的圖句。'}
      {ranges.length > 1 && `已收錄 ${trackInfo(scope.track).unitLabel} ${numbers}，其餘單元整理中。`}
    </p>}
  </div>;
}

export function TextbookPicker({ scope, units, onChange, to }: Props) {
  return <div className="learning-page book-picker">
    <StudyHeader back="/" choosing />
    <div className="book-heading"><h1>課本單元</h1><ResumeCard units={units} /></div>
    {!scope ? <p role="status">目前還沒有可用的單元。</p> : <>
      <ScopePicker scope={scope} onChange={onChange} />
      <BookSummary scope={scope} units={units} />
      <UnitTiles units={units} to={to} detail={tileDetail} cover={cover} />
    </>}
    <footer className="learning-footer"><Link to="/groups">我的群組</Link><Link to="/modes/words">搜尋全部單字</Link></footer>
  </div>;
}

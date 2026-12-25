import { Link } from 'react-router-dom';
import { ScopePicker, UnitTiles } from '../../components/ScopePicker';
import { StudyHeader, StudyIcon } from './StudyControls';
import { UnitCover } from './UnitCover';
import { useTextbookResume } from './textbookUnitShared';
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

const cover = (u: TextbookUnit) => <UnitCover unit={u} />;

function ResumeCard({ units }: { units: TextbookUnit[] }) {
  const resume = useTextbookResume(units);
  if (!resume) return null;
  return <Link className="book-resume" to={resume.bookmark.href}>
    <span>繼續學習 · {unitTitle(resume.unit)}</span>
    <small>第 {resume.bookmark.position} / {resume.bookmark.total} 張</small>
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

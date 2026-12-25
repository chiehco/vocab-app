import { useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { contentDb } from '../../db/contentDb';
import { findUnit } from '../direct/model';
import { addLV1ReviewedGroups } from '../direct/lv1ReviewedGroups';
import { getOrCreateTemplateGroup, startScopeSession } from '../direct/store';
import { saveWordList } from '../modes/wordLists';
import { practiceIds } from './model';
import { unitReleaseHold } from './unitReleasePolicy';
import { volumeName, publisherName, resolveTextbookScope, textbookPath, trackInfo, unitKey, unitsFor, unitTitle, type TextbookScope, type TextbookUnit } from './textbookCatalog';
import { TextbookPicker } from './TextbookPicker';
import { StudyHeader, StudyIcon } from './StudyControls';
import { UnitCover } from './UnitCover';
import { unitCardsPath, useTextbookResume } from './textbookUnitShared';
import { useUnitProgress } from '../../components/useUnitProgress';
import '../modes/learning-home.css';
import './study-card.css';


/** 已學幾詞：與選單元方塊同一個來源，避免兩頁數字不一致 */
function UnitProgress({ unit }: { unit: TextbookUnit }) {
  const progress = useUnitProgress([unit]);
  const total = unit.wordIds.length;
  if (!total) return null;
  const learned = Math.min(progress?.get(unitKey(unit)) ?? 0, total);
  return <div className="unit-detail-progress">
    <span>學習進度</span>
    <span>{learned >= total ? `已學完 ${total} 詞` : <>已學 <b>{learned}</b>／{total} 詞</>}</span>
    <progress aria-label="單元學習進度" value={learned} max={total} />
  </div>;
}

/** 有本單元的書籤就接著看，否則從第一張開始 */
function CardsEntry({ unit }: { unit: TextbookUnit }) {
  const resume = useTextbookResume([unit]);
  const start = unitCardsPath(unit);
  if (!resume) return <Link className="learning-primary" to={start}>看字卡 <StudyIcon name="next" /></Link>;
  return <div className="unit-detail-resume">
    <Link className="learning-primary" to={resume.bookmark.href}>
      繼續第 {resume.bookmark.position}／{resume.bookmark.total} 張 <StudyIcon name="next" />
    </Link>
    <Link className="learning-secondary" to={start}>從頭看</Link>
  </div>;
}

/** 預設出版社與類別不寫進網址，舊連結 /textbook?level=LV3 照樣可用 */
function scopeQuery(scope: TextbookScope) {
  const q = new URLSearchParams();
  if (scope.track !== '7000') q.set('track', scope.track);
  if (scope.publisher !== 'ivy') q.set('pub', scope.publisher);
  q.set('level', scope.volume);
  return q.toString();
}

export default function TextbookScreen() {
  const route = useParams();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const scope = resolveTextbookScope({ track: params.get('track'), publisher: params.get('pub'), volume: route.level ?? params.get('level') });
  const units = scope ? unitsFor(scope) : [];
  const hold = unitReleaseHold(route.level, Number(route.unit));
  const chosen = route.unit && scope?.volume === route.level ? units.find(u => u.unit === Number(route.unit)) : undefined;
  const textOnly = chosen && findUnit(chosen.unit, chosen.level)?.deliveryMode === 'text_only';
  const listPath = scope ? `/textbook?${scopeQuery(scope)}` : '/textbook';
  const needsWords = !!chosen;
  const words = useLiveQuery(async () => needsWords ? contentDb.words.toArray() : [], [needsWords]);
  const practicePending = !!chosen && (chosen.partial || textOnly) &&
    (!words || chosen.wordIds.some(id => !words.some(word => word.wordId === id)));
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function act(action: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true; setBusy(true); setError(''); setNotice('');
    try { await action(); } catch (e) { setError(e instanceof Error ? e.message : '無法開始，請再試一次。'); }
    finally { lock.current = false; setBusy(false); }
  }
  async function practice() {
    if (!chosen) return;
    if (chosen.partial || textOnly) {
      const selected = await contentDb.words.bulkGet(chosen.wordIds);
      if (selected.some(w => !w)) throw new Error('字卡資料尚未載入完整，請稍後再試。');
      const list = await saveWordList(selected.filter(w => !!w), chosen.name, textbookPath(chosen.level, chosen.unit));
      navigate(`/quiz?list=${encodeURIComponent(list.id)}&start=w2m`);
    } else {
      const unit = findUnit(chosen.unit, chosen.level)!;
      const ids = practiceIds(unit.items.filter(i => i.kind === 'vocabulary'));
      const session = await startScopeSession(ids, `${chosen.name} · 詞彙練習`);
      navigate(`/practice/direct?session=${encodeURIComponent(session.id)}`);
    }
  }
  async function addGroup() {
    if (!chosen) return;
    if (chosen.partial) await addLV1ReviewedGroups([chosen.unit]);
    else await getOrCreateTemplateGroup(chosen.unit, chosen.level);
    setNotice('已加入我的群組。');
  }

  if (!route.unit) return <TextbookPicker scope={scope} units={units}
    onChange={next => setParams(new URLSearchParams(scopeQuery(next)), { replace: true })}
    to={u => textbookPath(u.volume, u.unit) + (scope && (scope.track !== '7000' || scope.publisher !== 'ivy') ? `?${scopeQuery(scope)}` : '')} />;

  const town = chosen?.publisher === 'ivy' && chosen.track === '7000'
    ? chosen.level === 'LV4' && chosen.unit === 17 ? { to: '/town/LV4/17', label: 'Unit 17 城鎮試玩' }
      : chosen.level === 'LV1' && chosen.unit === 1 ? { to: '/town/LV1/1', label: 'LV1 單字小鎮' } : undefined
    : undefined;

  return <div className="learning-page unit-detail">
    <StudyHeader back={listPath} backLabel="選單元" choosing />
    {hold ? <section className="unit-detail-empty" aria-label="來源待補"><h1>來源待補</h1><p role="status">{hold.message}</p><Link className="learning-primary" to={listPath}>返回選單元</Link></section>
      : !chosen ? <section className="unit-detail-empty"><h1>找不到這個單元</h1><Link className="learning-primary" to={listPath}>選單元</Link></section> : <>
      <section className="unit-detail-main" aria-labelledby="unit-detail-title">
        <UnitCover unit={chosen} className="unit-detail-cover" size={320} eager />
        <div className="unit-detail-body">
          <p className="unit-detail-scope">{publisherName(chosen.publisher)} {trackInfo(chosen.track).label} · {volumeName(chosen.volume)}</p>
          <h1 id="unit-detail-title">{unitTitle(chosen)}</h1>
          <p className="unit-detail-meta"><span>{chosen.count} {chosen.partial ? '組圖句' : '個詞彙'}</span>{chosen.usageCount > 0 && <span>{chosen.usageCount} 項用法</span>}</p>
          <UnitProgress unit={chosen} />
          <div className="unit-detail-actions" aria-label="開始這個單元" role="group">
            <CardsEntry unit={chosen} />
            <button className="learning-secondary" disabled={busy || !words || practicePending} aria-busy={busy || practicePending} onClick={() => void act(practice)}>{textOnly ? `一般單字練習（${chosen.wordIds.length} 詞）` : '做題目'}{practicePending && ' · 準備中'}</button>
            <p className="unit-detail-hint">{chosen.partial || textOnly ? '題目使用已收錄詞條的一般單字練習；補充詞可在字卡閱讀。' : '範圍涵蓋整個單元，未練過的題目優先。可隨時離開，下次接著答。'}</p>
          </div>
          {chosen.partial && <p className="unit-detail-note">部分內容：目前提供已審閱的圖句。</p>}
          {textOnly && <p className="unit-detail-note">文字教材：可閱讀詞彙與用法。例句、圖片及教材題目整理中。</p>}
        </div>
      </section>
      <div className="unit-detail-more">
        {town && <Link className="learning-secondary town-home-entry" to={town.to}>{town.label} <StudyIcon name="next" /></Link>}
        <details><summary>更多選項</summary><button className="learning-secondary" disabled={busy} onClick={() => void act(addGroup)}>加入我的群組</button><Link className="learning-row" to="/groups">管理我的群組 →</Link></details>
      </div>
    </>}
    {error && <p role="alert">{error}</p>}{notice && <p role="status">{notice}</p>}
  </div>;
}

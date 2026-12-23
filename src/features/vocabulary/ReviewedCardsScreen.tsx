import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useState } from 'react';
import StudyCard from './StudyCard';
import { useCardSwipe } from '../../hooks/useCardSwipe';
import { useStudyBookmark } from '../modes/useStudyBookmark';
import images from './lv1ReviewedImages.json';
import { textbookPath } from './textbookCatalog';
import '../modes/learning-home.css';
import './reviewed-cards.css';

export default function ReviewedCardsScreen() {
  const [hideChinese, setHideChinese] = useState(false);
  const { unit } = useParams();
  const [params, setParams] = useSearchParams();
  const cards = images.filter(i => i.unit === Number(unit));
  const index = Math.max(0, cards.findIndex(i => i.id === params.get('item')));
  const card = cards[index];
  const path = textbookPath('LV1', Number(unit));
  const saveFailed = useStudyBookmark(card ? { href: `${path}/cards?item=${encodeURIComponent(card.id)}`,
    title: `LV1 Unit ${String(unit).padStart(2,'0')} · 圖句`, position: index + 1, total: cards.length } : undefined);
  const next = (n: number) => { setParams({item:cards[n].id}); window.scrollTo({top:0,behavior:'instant'}); };
  const swipe = useCardSwipe(card?.id ?? '', index > 0 ? () => next(index-1) : undefined,
    index < cards.length-1 ? () => next(index+1) : undefined);
  return <div className="learning-page reviewed-cards-page">
    <header className="learning-header"><Link to={cards.length ? path : '/textbook'}>← 課本單元</Link><Link to="/">首頁</Link></header>
    {!card ? <h1>找不到這個單元</h1> : <>
      <p className="learning-muted">LV1 Unit {String(unit).padStart(2,'0')} · {index + 1}／{cards.length} 張</p>
      <article className="study-swipe-surface" aria-label="學習字卡" {...swipe}>
        <StudyCard key={card.id} cardId={card.id} title={card.displayWord} pronunciation={card.displayWord}
          wordId={card.officialWordId} illustration={card.illustration}
          senseId={'senseId' in card.illustration ? card.illustration.senseId : undefined}
          hideChinese={hideChinese} onToggleChinese={()=>setHideChinese(!hideChinese)}/>
      </article>
      <div className="learning-card-nav"><button className="learning-secondary" disabled={index===0} onClick={() => next(index-1)}>上一張</button>{index < cards.length-1 ? <button className="learning-primary" onClick={() => next(index+1)}>下一張 →</button> : <Link className="learning-primary" to={path}>本單元看完了</Link>}</div>
      {saveFailed && <p role="alert">這張字卡的位置尚未保存，請確認儲存空間後重新整理。</p>}
    </>}
  </div>;
}

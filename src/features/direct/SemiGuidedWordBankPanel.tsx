import { useState } from 'react';
import { type WordBankContent } from './wordBankView';
import { startSemiGuidedWordBank, classifySemiGuidedWord, beginSemiGuidedPassage,
  chooseSemiGuidedWord, submitSemiGuidedWordBank, semiGuidedWordBankView,
  wordBankPosChoices, type SemiGuidedWordBank } from './wordBankClassification';

type Props = Readonly<{ content: WordBankContent; attemptKey: string }>;
const labels = { 'n.': '名詞', 'v.': '動詞', 'adj.': '形容詞', 'adv.': '副詞' } as const;

// Candidate panel only. Caller supplies reviewed content and a new key per passage.
export default function SemiGuidedWordBankPanel({ content, attemptKey }: Props) {
  return <SemiGuidedAttempt key={attemptKey} content={content} />;
}

function prepare(content: WordBankContent): SemiGuidedWordBank | null {
  try {
    return startSemiGuidedWordBank(content);
  } catch {
    return null;
  }
}

function SemiGuidedAttempt({ content }: { content: WordBankContent }) {
  const [initial] = useState(() => prepare(content));
  if (!initial) return <section aria-label="半引導文意選填">
    <p role="alert">這篇練習的資料不完整，暫時無法作答。</p>
  </section>;
  return <SemiGuidedSession initial={initial} />;
}

function SemiGuidedSession({ initial }: { initial: SemiGuidedWordBank }) {
  const [state, setState] = useState(initial);
  const [selected, setSelected] = useState(() => initial.attempt.state.slots[0].index);
  const view = semiGuidedWordBankView(state);
  const passage = view.passage;
  const active = passage.blanks.find(b => b.index === selected);
  function restart() {
    setState(initial);
    setSelected(initial.attempt.state.slots[0].index);
  }
  return <section aria-label="半引導文意選填">
    <h2>半引導文意選填</h2>
    {!view.classificationLocked ? <>
      <p>先為每個單字選擇一種詞性，可以修改或清除。全部分類後即可填空，不必先答對。</p>
      {view.classifications.map(item => <fieldset key={item.id} data-classification={item.id}>
        <legend lang="en">{item.id}</legend>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {wordBankPosChoices.map(pos => <button key={pos} type="button" data-pos={pos}
            aria-pressed={item.chosen === pos}
            style={{ minHeight: 44, padding: '4px 8px', border: '1px solid currentColor',
              outline: item.chosen === pos ? '2px solid currentColor' : undefined }}
            onClick={() => setState(current => classifySemiGuidedWord(current, item.id, pos))}>
            {labels[pos]} {pos}
          </button>)}
          <button type="button" data-action="clear-pos" disabled={item.chosen === null}
            onClick={() => setState(current => classifySemiGuidedWord(current, item.id, null))}>清除分類</button>
        </div>
      </fieldset>)}
      <p role="status">已分類 {view.classifications.filter(c => c.chosen !== null).length} / {view.classifications.length} 個</p>
      <button type="button" data-action="begin" disabled={!view.canBegin}
        onClick={() => setState(beginSemiGuidedPassage)}>開始填空</button>
    </> : <>
      <p>依照你自己的分類與文章語意填空。每個單字只能使用一次，分類正誤在整篇交卷後顯示。</p>
      <p lang="en" style={{ lineHeight: 2.5 }}>
        {passage.segments.map((segment, i) => {
          if (segment.kind === 'text') return <span key={i}>{segment.text}</span>;
          const blank = passage.blanks.find(b => b.index === segment.index)!;
          return <button key={i} type="button" data-blank={blank.index}
            aria-label={`第 ${blank.index} 空：${blank.chosen ?? '未作答'}`}
            aria-pressed={selected === blank.index} disabled={passage.submitted}
            style={{ minHeight: 44, padding: '4px 8px', margin: 2, border: '1px solid currentColor',
              outline: selected === blank.index ? '2px solid currentColor' : undefined }}
            onClick={() => setSelected(blank.index)}>({blank.index}) {blank.chosen ?? '___'}</button>;
        })}
      </p>
      <p role="status">第 {selected} 空</p>
      <div aria-label="詞庫" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {passage.options.map(option => {
          const chosen = view.classifications.find(c => c.id === option.id)?.chosen;
          return <button key={option.id} type="button" data-option={option.id}
            disabled={passage.submitted || !option.available}
            style={{ minHeight: 44, padding: '4px 8px', border: '1px solid currentColor' }}
            onClick={() => setState(current => chooseSemiGuidedWord(current, selected, option.id))}>
            <span lang="en">{option.id}</span>{chosen && <span>（你的分類：{labels[chosen]}）</span>}
          </button>;
        })}
      </div>
      <button type="button" data-action="clear" disabled={passage.submitted || !active?.chosen}
        onClick={() => setState(current => chooseSemiGuidedWord(current, selected, null))}>清除本空</button>
      <div aria-label="作答解析">
        {passage.blanks.map(blank => blank.feedback ? <details key={blank.index} open data-feedback={blank.index}>
          <summary>第 {blank.index} 空：{blank.feedback.correct ? '正確' : '錯誤'}</summary>
          <p>正解：<span lang="en">{blank.feedback.answer}</span></p>
          <ul>{blank.feedback.reviews.map(review => <li key={review.id}>
            <span lang="en">{review.id}</span>：{review.reasonZh}
          </li>)}</ul>
        </details> : null)}
      </div>
      <p>已填 {passage.blanks.filter(b => b.chosen !== null).length} / {passage.blanks.length} 空</p>
      <button type="button" data-action="submit" disabled={!passage.canSubmit}
        onClick={() => setState(submitSemiGuidedWordBank)}>整篇交卷</button>
      {passage.score && <p role="status" data-score>首次作答答對 {passage.score.correct} / {passage.score.total} 空</p>}
      {passage.submitted && <div aria-label="詞性分類解析">
        <h3>詞性分類結果（不計入填空分數）</h3>
        <ul>{view.classifications.map(item => <li key={item.id} data-classification-feedback={item.id}>
          <span lang="en">{item.id}</span>：{item.correct ? '正確' : '待訂正'}；
          可接受詞性：{item.accepted?.map(pos => labels[pos]).join('、')}
        </li>)}</ul>
      </div>}
    </>}
    <button type="button" data-action="restart" onClick={restart}>重新練習</button>
  </section>;
}

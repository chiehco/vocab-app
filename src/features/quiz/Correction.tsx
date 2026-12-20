import { useState } from "react";
import { explainSpelling, hasFillAnswerInput, inputHint, isExactFillAnswer } from "../../quiz/fillAnswer";
import "./correction.css";

type Props = { answer: string; original?: string };

// A local retrieval check. Never submit again to the scored round or the rewards store.
export default function Correction({ answer, original }: Props) {
  const [retry, setRetry] = useState("");
  const [checked, setChecked] = useState(false);
  const correct = checked && isExactFillAnswer(retry, answer);
  return <aside className="quiz-correction" aria-label="訂正練習">
    {original && <><p>你的答案：<bdi>{original}</bdi></p><p>{explainSpelling(original, answer)}</p></>}
    {correct ? <p role="status">訂正正確！本輪保留第一次作答紀錄。</p> :
      <form onSubmit={event => { event.preventDefault(); if (hasFillAnswerInput(retry)) setChecked(true); }}>
        <label>再拼一次英文答案（不計分）
          <input value={retry} autoCapitalize="none" autoCorrect="off" spellCheck={false}
            onChange={event => { setRetry(event.target.value); setChecked(false); }} />
        </label>
        <button type="submit" disabled={!hasFillAnswerInput(retry)}>核對拼字</button>
        <p role="status">{checked ? explainSpelling(retry, answer) : inputHint(retry)}</p>
      </form>}
  </aside>;
}

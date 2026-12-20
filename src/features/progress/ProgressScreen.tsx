import { quizSummary } from "./quizSummary";
import { useToday } from "../../hooks/useToday";
import { useLiveQuery } from "dexie-react-hooks";
import { getLogicalCardStates } from "../../db/progressIdentity";
import { progressDb } from "../../db/progressDb";
import { useStreak } from "../../hooks/useStreak";
import CheckInCalendar from "./CheckInCalendar";
import "../realm-pages.css";

export default function ProgressScreen() {
  const streakInfo = useStreak();
  const today = useToday();
  const totals = useLiveQuery(async () => {
    const quiz = quizSummary(today);
    const [, cards, checkInDays] = await Promise.all([
      progressDb.reviewLogs.each(quiz.count),
      getLogicalCardStates(),
      progressDb.checkIns.count(),
    ]);
    return { ...quiz.result(), started: cards.length, reviewing: cards.filter(card => card.state === "review").length, checkInDays };
  }, [today]);
  const rate = totals?.rate;

  return (
    <div className="realm-page progress-page">
      <header className="realm-header">
        <div><h1>學習紀錄</h1></div>
      </header>

      <section className="streak-monument" aria-labelledby="streak-title">
        <div className="streak-orbit"><span>{streakInfo?.streak ?? "—"}</span></div>
        <div><h2 id="streak-title">連續學習天數<em>{streakInfo?.streak ?? "—"} 日</em></h2><span>最長紀錄 {streakInfo?.longest ?? "—"} 日</span></div>
      </section>

      <section className="progress-ledger" aria-labelledby="ledger-title">
        <div className="realm-section-head"><h2 id="ledger-title">學習總覽</h2><span>{rate != null ? `近 7 天測驗正確率 ${rate}%` : totals ? "近 7 天尚無測驗紀錄" : "讀取中…"}</span></div>
        {rate != null && <div className="progress-line" aria-hidden="true"><i style={{ width: `${rate}%` }} /></div>}
        <p>{totals?.recent ? `近 7 天答對 ${totals.recentCorrect}／${totals.recent} 題。` : ""}測驗只計有標準答案的練習，不含字卡自評與複習。</p>
        <dl>
          <div><dt>已接觸單字</dt><dd>{totals?.started ?? "—"}<small>個</small></dd></div>
          <div><dt>進入複習階段</dt><dd>{totals?.reviewing ?? "—"}<small>個</small></dd></div>
          <div><dt>累計測驗答對數</dt><dd>{totals?.totalCorrect ?? "—"}<small>題</small></dd></div>
          <div><dt>累計學習天數</dt><dd>{totals?.checkInDays ?? "—"}<small>日</small></dd></div>
        </dl>
      </section>

      <section className="year-trace" aria-labelledby="year-title">
        <div className="realm-section-head"><h2 id="year-title">學習月曆</h2><span>有學的日子會蓋章</span></div>
        <CheckInCalendar />
      </section>
    </div>
  );
}

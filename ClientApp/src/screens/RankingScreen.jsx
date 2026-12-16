import { useState } from "react";
import styles from "./RankingScreen.module.css";
import classroom from "../assets/game/classroom.jpg";
import { DUMMY_RANKING, winRateText } from "../data/dummyData.js";

/* クラス図の RankingType に対応 */
const RANKING_TABS = [
  { type: "RATE", label: "レート" },
  { type: "WIN_RATE", label: "勝率" },
  { type: "MAX_STREAK", label: "連勝記録" },
  { type: "WINS", label: "勝利数" },
];

const winRate = ({ wins, losses, draws }) => {
  const total = wins + losses + draws;
  return total ? wins / total : 0;
};

const SORTERS = {
  RATE: (a, b) => b.rate - a.rate,
  WIN_RATE: (a, b) => winRate(b) - winRate(a),
  MAX_STREAK: (a, b) => b.maxStreak - a.maxStreak,
  WINS: (a, b) => b.wins - a.wins,
};

/*
ランキング画面．rows はサーバから受け取った一覧（いまはダミーを画面側で並べ替えている）．
 */
function RankingScreen({ rows = DUMMY_RANKING, myUserId = "yuuki", onShowRanking, onBack }) {
  const [rankingType, setRankingType] = useState("RATE");
  const sortedRows = [...rows].sort(SORTERS[rankingType]);

  const changeTab = (type) => {
    setRankingType(type);
    if (onShowRanking) {
      onShowRanking(type);
    }
  };

  return (
    <main className="screen real">
      <img className="full-bg dim" src={classroom} alt="" />

      <header className={styles.head}>
        <b>ランキング</b>
        <small>RANKING</small>
      </header>

      <button className={`gbtn ghost ${styles.backButton}`} type="button" onClick={onBack}>
        ← 戻る
      </button>

      <div className={styles.tabs}>
        {RANKING_TABS.map((tab) => (
          <button
            key={tab.type}
            className={`${styles.tab} ${tab.type === rankingType ? styles.active : ""}`}
            type="button"
            onClick={() => changeTab(tab.type)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className={`glass ${styles.table}`}>
        <div className={`${styles.row} ${styles.header}`}>
          <span>順位</span>
          <span>ユーザー</span>
          <span className={styles.num}>レート</span>
          <span className={styles.num}>勝率</span>
          <span className={styles.num}>戦績</span>
          <span className={styles.num}>最高連勝</span>
          <span className={styles.num}>現在の連勝</span>
        </div>
        {sortedRows.map((row, index) => (
          <div key={row.userId} className={`${styles.row} ${row.userId === myUserId ? styles.me : ""}`}>
            <span className={styles.no}>{index + 1}</span>
            <span>{row.userId}</span>
            <span className={styles.num}>{row.rate}</span>
            <span className={styles.num}>{winRateText(row)}</span>
            <span className={styles.num}>{row.wins}勝{row.losses}敗{row.draws}分</span>
            <span className={styles.num}>{row.maxStreak}</span>
            <span className={styles.num}>{row.currentStreak}</span>
          </div>
        ))}
      </div>
    </main>
  );
}

export default RankingScreen;

import styles from "./BattleResultScreen.module.css";
import classroom from "../assets/game/classroom.jpg";
import { PROFESSORS } from "../data/professors.js";
import { DUMMY_BATTLE_RESULT, DUMMY_USER, winRateText } from "../data/dummyData.js";

const RESULT_LABELS = { win: "勝利", lose: "敗北", draw: "引分" };

function BattleResultScreen({
  result = DUMMY_BATTLE_RESULT,
  user = DUMMY_USER,
  typeId = "yamazaki",
  onBattleAgain,
  onOpenRanking,
  onReturnToTitle,
}) {
  const images = PROFESSORS[typeId].images;

  return (
    <main className={`screen real ${styles[result.result]}`}>
      <img className="full-bg dim" src={classroom} alt="" />

      <div className={styles.big}>{RESULT_LABELS[result.result]}</div>
      <img className={styles.photo} src={result.result === "win" ? images.smug : images.front} alt="" />

      <div className={`glass ${styles.record}`}>
        <h3>
          {result.myProfessorName}　vs　{result.opponentProfessorName}
          <small>（{result.opponentUserId}）</small>
        </h3>
        <p>のこり体力：{result.remainingHp[0]} ― {result.remainingHp[1]}</p>
        <p>{result.message}</p>
        <p>
          レート：<span className={styles.gain}>{result.rate}</span>
          <span className={result.rateChange >= 0 ? styles.up : styles.down}>
            {result.rateChange >= 0 ? "+" : ""}{result.rateChange}
          </span>
          <small>（相手 {result.opponentRate}・勝つ見込み {result.winChance}%）</small>
        </p>
        <p>
          通算 {user.wins}勝 {user.losses}敗 {user.draws}分（勝率 {winRateText(user)}）　連勝 {user.currentStreak}（最高 {user.maxStreak}）
        </p>
      </div>

      <button className={`gbtn ${styles.actionButton}`} style={{ left: 430 }} type="button" onClick={onBattleAgain}>
        もう一度対戦
      </button>
      <button className={`gbtn ghost ${styles.actionButton}`} style={{ left: 692 }} type="button" onClick={onOpenRanking}>
        ランキング
      </button>
      <button className={`gbtn ghost ${styles.actionButton}`} style={{ left: 954 }} type="button" onClick={onReturnToTitle}>
        タイトルに戻る
      </button>
    </main>
  );
}

export default BattleResultScreen;

import styles from "./ModeSelectScreen.module.css";
import logo from "../assets/game/logo.webp";
import classroom from "../assets/game/classroom.jpg";
import trainIcon from "../assets/icons/icon_train.svg";
import battleIcon from "../assets/icons/icon_battle.svg";
import trophyIcon from "../assets/icons/icon_trophy.svg";
import { DUMMY_USER } from "../data/dummyData.js";

function ModeSelectScreen({
  user = DUMMY_USER,
  trainedCount = 2,
  onSelectTraining,
  onSelectBattle,
  onOpenRanking,
  onReturnToTitle,
}) {
  const canBattle = trainedCount > 0;
  const total = user.wins + user.losses + user.draws;
  const winRate = total ? Math.round((user.wins / total) * 100) : 0;

  return (
    <main className="screen pop">
      <img className="full-bg" src={classroom} alt="" />
      <div className={styles.photoShade} />
      <img className={styles.logo} src={logo} alt="教授娘" />

      <div className={`banner ${styles.banner}`}>ゲームモードを選択してください</div>

      <button className={`${styles.modeCard} ${styles.train}`} type="button" onClick={onSelectTraining}>
        <img className={styles.modeIcon} src={trainIcon} alt="" />
        <b className={styles.modeName}>育成</b>
        <span className={styles.modeText}>教授を選択して<br />自分だけの教授を育成しよう！</span>
      </button>

      <button className={`${styles.modeCard} ${styles.battle}`} type="button" onClick={onSelectBattle} disabled={!canBattle}>
        <img className={styles.modeIcon} src={battleIcon} alt="" />
        <b className={styles.modeName}>対戦</b>
        <span className={styles.modeText}>
          育てた教授で戦おう！<br />
          {canBattle ? `育成済み：${trainedCount}人` : "＊育成済みの教授が必要です"}
        </span>
      </button>

      <p className={styles.meta}>
        レート {user.rate}　｜　{user.wins}勝 {user.losses}敗 {user.draws}分（勝率 {winRate}%）　｜　連勝 {user.currentStreak}（最高 {user.maxStreak}）
      </p>

      <button className={`pill yellow ${styles.rankingButton}`} type="button" onClick={onOpenRanking}>
        <img className={styles.trophy} src={trophyIcon} alt="" />
        ランキング
      </button>

      <div className={styles.userTag}>ユーザー名：{user.userId}</div>

      <button className={`pill white sm ${styles.backButton}`} type="button" onClick={onReturnToTitle}>
        タイトルへ戻る
      </button>
    </main>
  );
}

export default ModeSelectScreen;

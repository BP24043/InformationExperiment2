import { useEffect, useState } from "react";
import styles from "./MatchingScreen.module.css";
import classroom from "../assets/game/classroom.jpg";

const formatTime = (seconds) => `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

/*
マッチング画面（ランダムマッチ）．isMatched が true になったら「マッチングしました」を表示する．
 */
function MatchingScreen({ isMatched = false, onCancelMatch }) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (isMatched) {
      return undefined;
    }
    const timer = setInterval(() => setElapsed((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, [isMatched]);

  return (
    <main className="screen real">
      <img className="full-bg dim" src={classroom} alt="" />

      <header className={styles.head}>
        <b>マッチング</b>
        <small>MATCHING</small>
      </header>

      <div className={`glass ${styles.box}`}>
        <span className={`${styles.spinner} ${isMatched ? styles.stopped : ""}`} />
        <h3 className={styles.message}>{isMatched ? "マッチングしました" : "対戦相手をさがしています…"}</h3>
        <p className={styles.label}>待機時間</p>
        <p className={styles.elapsed}>{formatTime(elapsed)}</p>
      </div>

      {!isMatched && (
        <button className={`gbtn ghost ${styles.cancelButton}`} type="button" onClick={onCancelMatch}>
          キャンセル
        </button>
      )}
    </main>
  );
}

export default MatchingScreen;

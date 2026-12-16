import { useState } from "react";
import styles from "./BattleProfessorSelectScreen.module.css";
import classroom from "../assets/game/classroom.jpg";
import RankBadge from "../components/RankBadge.jsx";
import { PROFESSORS } from "../data/professors.js";
import { findSkill } from "../data/skills.js";
import { DUMMY_TRAINED_PROFESSORS, DUMMY_USER } from "../data/dummyData.js";
import { STATUS_DEFS, formatStatus, overallRankIndex, rankIndexOf } from "../utils/status.js";

/*
対戦教授選択画面．教授を選んでから「対戦相手をさがす」でランダムマッチを始める．
 */
function BattleProfessorSelectScreen({
  professors = DUMMY_TRAINED_PROFESSORS,
  user = DUMMY_USER,
  onRequestRandomMatch,
  onBack,
}) {
  const [selectedId, setSelectedId] = useState(null);

  return (
    <main className="screen real">
      <img className="full-bg dim" src={classroom} alt="" />

      <header className={styles.head}>
        <b>オンライン対戦</b>
        <small>SELECT YOUR PROFESSOR</small>
      </header>

      <div className={styles.list}>
        {professors.map((item) => {
          const base = PROFESSORS[item.typeId];
          const isSelected = item.professorId === selectedId;
          return (
            <button
              key={item.professorId}
              className={`glass ${styles.card} ${isSelected ? styles.selected : ""}`}
              type="button"
              onClick={() => setSelectedId(item.professorId)}
            >
              <img className={styles.photo} src={base.images.front} alt="" />
              <span className={styles.name}>
                <b>{item.name}</b>
                <small>戦績 {item.record.wins}勝{item.record.losses}敗{item.record.draws}分</small>
              </span>
              <span className={styles.statusGrid}>
                {STATUS_DEFS.map(({ key, name }) => (
                  <span key={key} className={styles.statusItem}>
                    {name}
                    <em>{formatStatus(key, item.status[key])}</em>
                    <RankBadge rankIndex={rankIndexOf(key, item.status[key])} className={styles.statusRank} />
                  </span>
                ))}
              </span>
              <span className={styles.skills}>技：{item.skillIds.map((id) => findSkill(id).name).join("・")}</span>
              <RankBadge rankIndex={overallRankIndex(item.status)} className={styles.overallRank} />
            </button>
          );
        })}
      </div>

      <button
        className={`gbtn ${styles.searchButton}`}
        type="button"
        disabled={selectedId === null}
        onClick={() => onRequestRandomMatch(selectedId)}
      >
        対戦相手をさがす
      </button>

      <button className={`gbtn ghost ${styles.backButton}`} type="button" onClick={onBack}>
        ← 戻る
      </button>

      <p className={styles.foot}>
        レート {user.rate}　｜　{user.currentStreak}連勝中（最高 {user.maxStreak}）
      </p>
    </main>
  );
}

export default BattleProfessorSelectScreen;

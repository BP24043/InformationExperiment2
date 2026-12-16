import { useState } from "react";
import styles from "./AllocationScreen.module.css";
import RankBadge from "../components/RankBadge.jsx";
import { PROFESSORS } from "../data/professors.js";
import { DUMMY_TRAINING } from "../data/dummyData.js";
import { STATUS_DEFS, STATUS_KEYS, barWidth, formatStatus, isCapped, rankIndexOf, stepOf } from "../utils/status.js";

const emptyAllocation = () => Object.fromEntries(STATUS_KEYS.map((key) => [key, 0]));

/*
強化ポイントの割り振り画面．
autoAllocation を渡すと（クイズ不正解のとき）、割り振り済みの結果を表示して▲▼を押せなくする．
 */
function AllocationScreen({
  training = { ...DUMMY_TRAINING, week: 9 },
  points = 4,
  headline = "頑張った！",
  message,
  autoAllocation = null,
  onAllocate,
}) {
  const [allocation, setAllocation] = useState(() => autoAllocation ?? emptyAllocation());
  const professor = PROFESSORS[training.typeId];
  const isAuto = autoAllocation !== null;
  const used = Object.values(allocation).reduce((sum, value) => sum + value, 0);
  const left = points - used;

  const valueAfter = (key, add = allocation[key]) => {
    const raised = training.status[key] + stepOf(key) * add;
    const def = STATUS_DEFS.find((item) => item.key === key);
    return def.cap ? Math.min(def.cap, raised) : raised;
  };
  const canRaise = (key) => !isAuto && left > 0 && !isCapped(key, valueAfter(key));
  const allCapped = STATUS_KEYS.every((key) => isCapped(key, valueAfter(key)));

  const changePoint = (key, diff) => {
    setAllocation((current) => ({ ...current, [key]: current[key] + diff }));
  };

  return (
    <main className={`screen pop ${styles.screen}`}>
      <div className={styles.weekBox}>
        <b>{training.week}週目</b>
        <small>のこり {training.totalWeeks - training.week + 1} 週</small>
      </div>

      <div className={styles.bubble}>
        <span className={styles.who}>{professor.name}</span>
        <b className={styles.headline}>{headline}</b>
        <p>{message ?? `強化ポイントを${points}Pt入手した。${isAuto ? "自動で振り分けました" : "強化しましょう"}`}</p>
      </div>

      <div className={styles.pointBox}>
        残りスキルポイント数：<b>{left}</b>
      </div>
      <button
        className={`pill ${styles.execButton}`}
        type="button"
        disabled={left > 0 && !allCapped}
        onClick={() => onAllocate(allocation)}
      >
        強化実行
      </button>
      <p className={styles.note}>
        このイベントの強化ポイント {points}pt　{isAuto ? "※自動で振り分けました" : "※パネルか▲で1pt振る／▼で取り消し"}
      </p>

      <div className={styles.portraitBox}>
        <img className={styles.portrait} src={professor.images.smug} alt={professor.name} />
        <span className={styles.nameTag}>{professor.name}</span>
      </div>

      <div className={styles.statusGrid}>
        {STATUS_DEFS.map(({ key, name, step, unit }) => {
          const current = training.status[key];
          const after = valueAfter(key);
          return (
            <div
              key={key}
              className={`${styles.statusBox} ${allocation[key] ? styles.raised : ""}`}
              onClick={() => canRaise(key) && changePoint(key, 1)}
            >
              <div className={styles.statusTop}>
                <span>{name}<small>1pt=+{step}{unit ?? ""}</small></span>
                <RankBadge rankIndex={rankIndexOf(key, after)} className={styles.statusRank} />
              </div>
              <div className={styles.statusValue}>
                {formatStatus(key, after)}
                {allocation[key] > 0 && <em>+{Math.round(after - current)}{unit ?? ""}</em>}
              </div>
              <div className={`bar ${styles.statusBar}`}>
                <i className="preview" style={{ width: barWidth(key, after) }} />
                <i style={{ width: barWidth(key, current) }} />
              </div>
              <div className={styles.controls}>
                <button type="button" disabled={!canRaise(key)} onClick={(event) => { event.stopPropagation(); changePoint(key, 1); }}>▲</button>
                <button type="button" disabled={isAuto || allocation[key] === 0} onClick={(event) => { event.stopPropagation(); changePoint(key, -1); }}>▼</button>
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
}

export default AllocationScreen;

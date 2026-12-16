import { useState } from "react";
import styles from "./TrainingScreen.module.css";
import RankBadge from "../components/RankBadge.jsx";
import cafeteriaIcon from "../assets/icons/icon_cafeteria.svg";
import labIcon from "../assets/icons/icon_lab.svg";
import gymIcon from "../assets/icons/icon_gym.svg";
import { PROFESSORS } from "../data/professors.js";
import { DUMMY_EVENTS, DUMMY_TRAINING } from "../data/dummyData.js";
import { STATUS_DEFS, barWidth, formatStatus, rankIndexOf } from "../utils/status.js";

const EVENT_ICONS = { cafeteria: cafeteriaIcon, lab: labIcon, gym: gymIcon };
const EVENT_LEFTS = [50, 313, 583];

function TrainingScreen({
  training = DUMMY_TRAINING,
  events = DUMMY_EVENTS,
  fixedEvent = null,
  line,
  onSelectEvent,
  onStartFixedEvent,
  onQuitTraining,
}) {
  const [isQuitDialogOpen, setIsQuitDialogOpen] = useState(false);
  const professor = PROFESSORS[training.typeId];
  const remaining = training.totalWeeks - training.week + 1;
  const message = line ?? (training.week === 1
    ? `「真の山崎准教授」を決める日まで、あと${training.totalWeeks}週。今週は何をする？`
    : "今週は何をする？");

  return (
    <main className={`screen pop ${styles.screen}`}>
      <div className={styles.weekBox}>
        <b>{training.week}週目</b>
        <small>のこり {remaining} 週</small>
      </div>

      <div className={styles.statusGrid}>
        {STATUS_DEFS.map(({ key, name }) => {
          const value = training.status[key];
          return (
            <div key={key} className={styles.statusBox}>
              <span className={styles.statusName}>{name}</span>
              <span className={styles.statusValue}>{formatStatus(key, value)}</span>
              <RankBadge rankIndex={rankIndexOf(key, value)} className={styles.statusRank} />
              <div className={`bar ${styles.statusBar}`}>
                <i style={{ width: barWidth(key, value) }} />
              </div>
            </div>
          );
        })}
      </div>

      <button className={`pill white sm ${styles.quitButton}`} type="button" onClick={() => setIsQuitDialogOpen(true)}>
        ‖ 育成中断
      </button>

      {fixedEvent ? (
        <button className={`${styles.eventCircle} ${styles.big}`} style={{ "--event-color": "#e8336f" }} type="button" onClick={onStartFixedEvent}>
          <span className={styles.letter}>!</span>
          <b className={styles.eventName}>{fixedEvent.name}</b>
          <small className={styles.eventHint}>クイズ／強化ポイント{fixedEvent.points}Pt</small>
        </button>
      ) : (
        events.map((event, index) => (
          <button
            key={event.eventId}
            className={styles.eventCircle}
            style={{ left: EVENT_LEFTS[index], "--event-color": event.color }}
            type="button"
            onClick={() => onSelectEvent(event.eventId)}
          >
            <span className={styles.letter}>{event.letter}</span>
            <img className={styles.eventIcon} src={EVENT_ICONS[event.icon]} alt="" />
            <b className={styles.eventName}>{event.name[0]}<br />{event.name[1]}</b>
            <small className={styles.eventHint}>{event.hint}</small>
          </button>
        ))
      )}

      <div className={styles.portraitBox}>
        <img className={styles.portrait} src={professor.images.good} alt={professor.name} />
        <span className={styles.nameTag}>{professor.name}</span>
      </div>

      <div className={styles.bubble}>
        <span className={styles.who}>{professor.name}</span>
        {message}
      </div>

      {isQuitDialogOpen && (
        <div className={styles.dialogBack}>
          <div className={`card ${styles.dialog}`}>
            <h3>育成を中断しますか？</h3>
            <p>途中までの育成データは保存されず、モード選択に戻ります。</p>
            <div className={styles.dialogButtons}>
              <button className="pill sm" type="button" onClick={onQuitTraining}>中断する</button>
              <button className="pill white sm" type="button" onClick={() => setIsQuitDialogOpen(false)}>育成をつづける</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default TrainingScreen;

import styles from "./EventScreen.module.css";
import cafeteria from "../assets/game/cafeteria.jpg";
import classroom from "../assets/game/classroom.jpg";
import { DUMMY_EVENT_DETAILS } from "../data/dummyData.js";
import { STATUS_DEFS } from "../utils/status.js";

const CHOICE_LEFTS = [88, 470, 852];

/* ジム・研究室の背景画像はまだないので教室で代用 */
const BACKGROUNDS = { 1: cafeteria };

/*
小イベント画面．event は Db の events / event_choices の形（DUMMY_EVENT_DETAILS を参照）．
counts は選択肢ごとの選んだ回数（choiceId がキー）．
 */
function EventScreen({ event = DUMMY_EVENT_DETAILS[1], counts = {}, onSelectChoice }) {
  return (
    <main className="screen pop">
      <img className="full-bg" src={BACKGROUNDS[event.eventId] ?? classroom} alt="" />
      <div className={`banner ${styles.banner}`}>{event.title}</div>

      {event.choices.map((choice, index) => (
        <button
          key={choice.choiceId}
          className={styles.choice}
          style={{ left: CHOICE_LEFTS[index] }}
          type="button"
          onClick={() => onSelectChoice(index)}
        >
          <span className={styles.choiceName}>{choice.label}</span>
          <span className={styles.effects}>
            {STATUS_DEFS.filter(({ key }) => choice.up[key] > 0).map(({ key, name, unit }) => (
              <span key={key}>{name} <em>+{choice.up[key]}{unit ?? ""}</em></span>
            ))}
            <span>強化ポイント <em>+{choice.gainedPoints}Pt</em></span>
          </span>
          <span className={styles.comment}>
            {choice.comment}
            <br />
            <b>{event.countLabel ?? "選んだ回数"}：{counts[choice.choiceId] ?? 0}回</b>
          </span>
        </button>
      ))}
    </main>
  );
}

export default EventScreen;

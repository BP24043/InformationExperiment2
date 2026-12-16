import styles from "./EventScreen.module.css";
import cafeteria from "../assets/game/cafeteria.jpg";
import { DUMMY_EVENT_DETAIL } from "../data/dummyData.js";

const CHOICE_LEFTS = [88, 470, 852];

function EventScreen({ event = DUMMY_EVENT_DETAIL, background = cafeteria, onSelectChoice }) {
  return (
    <main className="screen pop">
      <img className="full-bg" src={background} alt="" />
      <div className={`banner ${styles.banner}`}>{event.title}</div>

      {event.choices.map((choice, index) => (
        <button
          key={choice.label}
          className={styles.choice}
          style={{ left: CHOICE_LEFTS[index] }}
          type="button"
          onClick={() => onSelectChoice(index)}
        >
          <span className={styles.choiceName}>{choice.label}</span>
          <span className={styles.effects}>
            {choice.effects.map(([name, value]) => (
              <span key={name}>{name} <em>{value}</em></span>
            ))}
          </span>
          <span className={styles.comment}>
            {choice.comment}
            <br />
            <b>{event.countLabel ?? "選んだ回数"}：{choice.count}回</b>
          </span>
        </button>
      ))}
    </main>
  );
}

export default EventScreen;

import { useEffect, useState } from "react";
import styles from "./BattleScreen.module.css";
import classroom from "../assets/game/classroom.jpg";
import { PROFESSORS } from "../data/professors.js";
import { findSkill } from "../data/skills.js";
import { DUMMY_OPPONENT, DUMMY_TRAINED_PROFESSORS, DUMMY_USER } from "../data/dummyData.js";

const REACTIONS = ["GOOD", "NICE", "SORRY", "THANKS"];

const hpColor = (ratio) => (ratio > 0.5 ? "#79e08f" : ratio > 0.2 ? "#f2c94c" : "#eb5757");

function HpBox({ side, name, label, owner, hp, maxHp, showNumber }) {
  const ratio = maxHp ? hp / maxHp : 0;
  return (
    <div className={`${styles.hpBox} ${styles[side]}`}>
      <span className={styles.hpName}>{name}</span>
      <small className={styles.hpLabel}>{label}</small>
      <span className={styles.hpOwner}>
        {owner.userId} R{owner.rate}
        {owner.currentStreak > 0 && <b> {owner.currentStreak}連勝中</b>}
      </span>
      <span className={styles.hpText}>HP</span>
      <span className={styles.hpBar}>
        <i style={{ width: `${ratio * 100}%`, background: hpColor(ratio) }} />
      </span>
      {showNumber && <span className={styles.hpNumber}>{hp}/{maxHp}</span>}
    </div>
  );
}

/*
対戦画面．skills の remaining は残り使用回数．
isWaiting が true の間（相手の行動待ち・演出中）は技を選べない．
 */
function BattleScreen({
  me = DUMMY_USER,
  myProfessor = { ...DUMMY_TRAINED_PROFESSORS[0], hp: 430, maxHp: 430 },
  opponent = DUMMY_OPPONENT,
  opponentHp = { hp: 396, maxHp: 396 },
  turn = 1,
  maxTurn = 10,
  message = `${DUMMY_OPPONENT.userId}の ${DUMMY_OPPONENT.professor.name}が\nしょうぶを しかけてきた！`,
  skills = myProfessor.skillIds.map((skillId) => ({ skillId, remaining: findSkill(skillId).maxUses })),
  isWaiting = false,
  ping = 42,
  onSelectSkill,
  onSendReaction,
}) {
  const [cursor, setCursor] = useState(0);
  const myImages = PROFESSORS[myProfessor.typeId].images;
  const opponentImages = PROFESSORS[opponent.professor.typeId].images;

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (isWaiting) {
        return;
      }
      if (event.key === "ArrowUp") {
        setCursor((value) => (value + skills.length - 1) % skills.length);
      } else if (event.key === "ArrowDown") {
        setCursor((value) => (value + 1) % skills.length);
      } else if (event.key === "Enter") {
        const skill = skills[cursor];
        if (skill && skill.remaining > 0) {
          onSelectSkill(skill.skillId);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [cursor, isWaiting, skills, onSelectSkill]);

  return (
    <main className="screen pixel">
      <img className="full-bg" src={classroom} alt="" />

      <div className={styles.turnChip}>ターン {turn}/{maxTurn}</div>
      <div className={styles.netChip}><i />ONLINE　ランダムマッチ　ping {ping}ms</div>

      <span className={styles.platform} />
      <img className={styles.opponentImage} src={opponentImages.fight} alt="" />
      <img className={styles.myImage} src={myImages.back} alt="" />

      <HpBox side="mine" name={myProfessor.name} label="じぶん" owner={me} hp={myProfessor.hp} maxHp={myProfessor.maxHp} showNumber />
      <HpBox side="theirs" name={opponent.professor.name} label="あいて" owner={opponent} hp={opponentHp.hp} maxHp={opponentHp.maxHp} />

      <div className={styles.reactionPanel}>
        <span className={styles.reactionTitle}>リアクション</span>
        {REACTIONS.map((type) => (
          <button key={type} className={styles.reactionButton} type="button" onClick={() => onSendReaction(type)}>
            {type}
          </button>
        ))}
      </div>

      <div className={styles.messageBox}>
        <p className={styles.messageInner}>{message}</p>
      </div>

      <div className={styles.commandBox}>
        {skills.map((item, index) => {
          const skill = findSkill(item.skillId);
          return (
            <button
              key={item.skillId}
              className={`${styles.command} ${index === cursor && !isWaiting ? styles.cursor : ""}`}
              style={{ top: 29.5 + index * 54 }}
              type="button"
              title={skill.description}
              disabled={isWaiting || item.remaining <= 0}
              onMouseEnter={() => setCursor(index)}
              onClick={() => onSelectSkill(item.skillId)}
            >
              <span>{skill.name}</span>
              <span className={styles.uses}>{item.remaining}/{skill.maxUses}</span>
            </button>
          );
        })}
        <p className={styles.help}>↑↓キーで選択・Enterで決定</p>
      </div>
    </main>
  );
}

export default BattleScreen;

import { useState } from "react";
import styles from "./SkillSelectScreen.module.css";
import { PROFESSORS } from "../data/professors.js";
import { MAX_SKILLS, SKILL_TYPE_LABELS, findSkill, skillSpec, skillsFor } from "../data/skills.js";

/*
技選択画面（育成教授選択画面のあと）．対戦で使う技を3つ選ぶ．
育成中は技を変更できないので、ここで決めた3つで育成・対戦を行う．
 */
function SkillSelectScreen({ typeId = "yamazaki", skills, onDecideSkills, onBack }) {
  const professor = PROFESSORS[typeId];
  const candidates = skills ?? skillsFor(typeId);
  const [selectedIds, setSelectedIds] = useState([]);
  const isFull = selectedIds.length >= MAX_SKILLS;

  const toggleSkill = (skillId) => {
    setSelectedIds((current) => {
      if (current.includes(skillId)) {
        return current.filter((id) => id !== skillId);
      }
      return current.length < MAX_SKILLS ? [...current, skillId] : current;
    });
  };

  return (
    <main className={`screen pop ${styles.screen}`}>
      <section className={`card ${styles.side}`}>
        <div className={styles.figure}>
          <span className={styles.typeBadge}>{professor.type}</span>
          <img className={styles.portrait} src={professor.images.good} alt={professor.name} />
          <span className={styles.nameTag}>{professor.name}</span>
        </div>

        <h3 className={styles.slotTitle}>
          選んだ技 <small>{selectedIds.length}/{MAX_SKILLS}</small>
        </h3>
        {Array.from({ length: MAX_SKILLS }, (_, index) => {
          const skill = selectedIds[index] ? findSkill(selectedIds[index]) : null;
          return (
            <div key={index} className={`${styles.slot} ${skill ? "" : styles.empty}`} style={{ top: 470 + index * 60 }}>
              <span className={styles.slotNumber}>{index + 1}</span>
              {skill ? (
                <>
                  <span className={`tag t-${skill.type} ${styles.slotTag}`}>{SKILL_TYPE_LABELS[skill.type]}</span>
                  <span className={styles.slotName}>{skill.name}</span>
                </>
              ) : (
                <span className={styles.slotName}>（まだ選んでいません）</span>
              )}
            </div>
          );
        })}
      </section>

      <div className={`banner ${styles.banner}`}>
        対戦で使う技を{MAX_SKILLS}つ選んでください
        <span className={styles.counter}>選択中 {selectedIds.length}/{MAX_SKILLS}</span>
      </div>

      <div className={styles.grid}>
        {candidates.map((skill) => {
          const order = selectedIds.indexOf(skill.skillId);
          const isSelected = order >= 0;
          return (
            <button
              key={skill.skillId}
              className={`${styles.skillCard} ${isSelected ? styles.selected : ""}`}
              type="button"
              disabled={isFull && !isSelected}
              onClick={() => toggleSkill(skill.skillId)}
            >
              {isSelected && <span className={styles.order}>{order + 1}</span>}
              <span className={styles.tags}>
                <span className={`tag t-${skill.type} ${styles.cardTag}`}>{SKILL_TYPE_LABELS[skill.type]}</span>
                {skill.exclusiveFor && <span className={`tag t-exclusive ${styles.cardTag}`}>専用</span>}
              </span>
              <b className={styles.cardName}>{skill.name}</b>
              <span className={styles.cardText}>{skill.description}</span>
              <span className={styles.cardSpec}>{skillSpec(skill)}</span>
            </button>
          );
        })}
      </div>

      <button className={`pill white sm ${styles.backButton}`} type="button" onClick={onBack}>
        ← 教授選択に戻る
      </button>
      <p className={styles.note}>※育成がはじまると技は変更できません</p>
      <button
        className={`pill ${styles.decideButton}`}
        type="button"
        disabled={!isFull}
        onClick={() => onDecideSkills(selectedIds)}
      >
        この{MAX_SKILLS}つで育成をはじめる
      </button>
    </main>
  );
}

export default SkillSelectScreen;

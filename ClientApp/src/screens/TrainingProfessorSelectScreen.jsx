import { useState } from "react";
import styles from "./TrainingProfessorSelectScreen.module.css";
import CroppedImage from "../components/CroppedImage.jsx";
import RankBadge from "../components/RankBadge.jsx";
import { PROFESSORS, PROFESSOR_IDS } from "../data/professors.js";
import { findSkill, skillSpec, SKILL_TYPE_LABELS } from "../data/skills.js";
import { STATUS_DEFS, barWidth, formatStatus, rankIndexOf } from "../utils/status.js";

/* drawioで調整した、教授ごとの立ち絵の切り抜きと位置 */
const PORTRAITS = {
  yamazaki: { crop: { top: 2.83, right: 28.89, bottom: 1.83, left: 27.44 }, style: { left: 56.5, top: 69.2, width: 185.1, height: 538.8 } },
  miyoshi: { crop: { top: 3, right: 27.78, bottom: 2.5, left: 24.22 }, style: { left: 42, top: 68, width: 201.9, height: 530 } },
};

function TrainingProfessorSelectScreen({ initialTypeId = "yamazaki", onSelectProfessor, onBack }) {
  const [selectedTypeId, setSelectedTypeId] = useState(initialTypeId);
  const professor = PROFESSORS[selectedTypeId];
  const exclusiveSkill = findSkill(professor.exclusiveSkillId);

  return (
    <main className={`screen pop ${styles.screen}`}>
      <div className={styles.listTitle}>教授を選ぶ</div>

      {PROFESSOR_IDS.map((typeId, index) => {
        const item = PROFESSORS[typeId];
        return (
          <button
            key={typeId}
            className={`${styles.profTab} ${typeId === selectedTypeId ? styles.selected : ""}`}
            style={{ top: 82 + index * 114 }}
            type="button"
            onClick={() => setSelectedTypeId(typeId)}
          >
            <span className={styles.face}>
              <img src={item.images.good} alt="" />
            </span>
            <span className={styles.tabText}>
              <b>{item.name}</b>
              <small>{item.type}</small>
            </span>
          </button>
        );
      })}

      <button className={`pill white sm ${styles.backButton}`} type="button" onClick={onBack}>
        ← 戻る
      </button>

      <section className={`card ${styles.window}`}>
        <div className={styles.figure}>
          <span className={styles.typeBadge}>{professor.type}</span>
          <span className={styles.portrait} style={PORTRAITS[selectedTypeId].style}>
            <CroppedImage className={styles.portraitImage} src={professor.images.front} crop={PORTRAITS[selectedTypeId].crop} alt={professor.name} />
          </span>
          <p className={styles.quote}>「{professor.quote}」</p>
        </div>

        <h2 className={styles.name}>
          {professor.name}
          <span className={styles.title}>{professor.title}</span>
        </h2>
        <p className={styles.description}>{professor.description}</p>
        <p className={styles.profile}>{professor.profile}</p>
        <div className={styles.chips}>
          <span className={`${styles.chip} ${styles.good}`}>得意：{professor.good}</span>
          <span className={`${styles.chip} ${styles.weak}`}>苦手：{professor.weak}</span>
        </div>

        <h3 className={`${styles.section} ${styles.statusSection}`}>初期パラメータ</h3>
        <div className={styles.statusGrid}>
          {STATUS_DEFS.map(({ key, name }) => {
            const value = professor.baseStatus[key];
            return (
              <div key={key} className={styles.statusBox}>
                <span className={styles.statusName}>{name}</span>
                <em className={styles.statusValue}>{formatStatus(key, value)}</em>
                <RankBadge rankIndex={rankIndexOf(key, value)} className={styles.statusRank} />
                <div className={`bar ${styles.statusBar}`}>
                  <i style={{ width: barWidth(key, value) }} />
                </div>
              </div>
            );
          })}
        </div>

        <h3 className={`${styles.section} ${styles.skillSection}`}>
          専用技 <small>（次の技選択で、この教授だけが選べる技）</small>
        </h3>
        <div className={styles.exclusive}>
          <span className={`tag t-${exclusiveSkill.type} ${styles.skillTag}`}>{SKILL_TYPE_LABELS[exclusiveSkill.type]}</span>
          <b className={styles.skillName}>{exclusiveSkill.name}</b>
          <span className={styles.skillSpec}>{skillSpec(exclusiveSkill)}</span>
          <p className={styles.skillText}>{exclusiveSkill.description} ※{professor.name}だけが使える</p>
        </div>

        <button className={`pill ${styles.goButton}`} type="button" onClick={() => onSelectProfessor(selectedTypeId)}>
          {professor.name}で育成をはじめる
        </button>
      </section>
    </main>
  );
}

export default TrainingProfessorSelectScreen;

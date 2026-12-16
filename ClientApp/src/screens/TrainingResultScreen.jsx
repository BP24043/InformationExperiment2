import { useState } from "react";
import styles from "./TrainingResultScreen.module.css";
import CroppedImage from "../components/CroppedImage.jsx";
import RankBadge from "../components/RankBadge.jsx";
import { PROFESSORS } from "../data/professors.js";
import { DUMMY_TRAINED_PROFESSORS } from "../data/dummyData.js";
import { SKILL_TYPE_LABELS, findSkill } from "../data/skills.js";
import { STATUS_DEFS, barWidth, formatStatus, overallRankIndex, rankIndexOf } from "../utils/status.js";

const MAX_NAME_LENGTH = 8;
const PORTRAIT_CROP = { top: 5, right: 15, bottom: 35.17, left: 4.56 };

function TrainingResultScreen({ result = DUMMY_TRAINED_PROFESSORS[0], onSaveProfessor }) {
  const professor = PROFESSORS[result.typeId];
  const [name, setName] = useState(professor.name);

  const handleSave = () => {
    onSaveProfessor((name.trim() || professor.name).slice(0, MAX_NAME_LENGTH));
  };

  return (
    <main className={`screen pop ${styles.screen}`}>
      <div className={`banner ${styles.banner}`}>育成完了！　最終パラメータ</div>

      <div className={styles.portraitBox}>
        <CroppedImage className={styles.portrait} src={professor.images.good} crop={PORTRAIT_CROP} alt={professor.name} />
        <span className={styles.nameTag}>{professor.name}</span>
      </div>
      <div className={styles.overall}>
        総合ランク
        <RankBadge rankIndex={overallRankIndex(result.status)} className={styles.overallRank} />
      </div>

      <div className={styles.statusGrid}>
        {STATUS_DEFS.map(({ key, name: statusName }) => {
          const value = result.status[key];
          return (
            <div key={key} className={styles.statusBox}>
              <span className={styles.statusName}>{statusName}</span>
              <span className={styles.statusValue}>{formatStatus(key, value)}</span>
              <RankBadge rankIndex={rankIndexOf(key, value)} className={styles.statusRank} />
              <div className={`bar ${styles.statusBar}`}>
                <i style={{ width: barWidth(key, value) }} />
              </div>
            </div>
          );
        })}
      </div>

      <div className={styles.skillsBox}>
        <b className={styles.skillsTitle}>対戦で使う技</b>
        {result.skillIds.map((skillId) => {
          const skill = findSkill(skillId);
          return (
            <div key={skillId} className={styles.skillRow}>
              <span className={`tag t-${skill.type} ${styles.skillTag}`}>{SKILL_TYPE_LABELS[skill.type]}</span>
              {skill.name}
            </div>
          );
        })}
      </div>

      <label className={styles.nameLabel} htmlFor="professorName">対戦で表示する名前（{MAX_NAME_LENGTH}文字まで）</label>
      <input
        id="professorName"
        className={styles.nameInput}
        type="text"
        maxLength={MAX_NAME_LENGTH}
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      <button className={`pill ${styles.saveButton}`} type="button" onClick={handleSave}>
        登録してモード選択へ
      </button>
    </main>
  );
}

export default TrainingResultScreen;

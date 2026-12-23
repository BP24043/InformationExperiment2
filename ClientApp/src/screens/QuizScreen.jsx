import styles from "./QuizScreen.module.css";
import classroom from "../assets/game/classroom.jpg";
import { DUMMY_QUIZ } from "../data/dummyData.js";
import { STATUS_DEFS } from "../utils/status.js";

/*
quiz は Db の quizzes / quiz_choices の形（choiceNo は1始まり）．label は「中間テスト」など週から決まる名前．
result を渡すと正解・不正解と獲得ポイントを表示する（例：DUMMY_QUIZ_RESULT）．
不正解のときは自動で振り分けた能力値もここで表示し、割り振り画面は使わない．
 */
function QuizScreen({ quiz = DUMMY_QUIZ, label = "中間テスト", result = null, onAnswer, onNext }) {
  const optionState = (choiceNo) => {
    if (!result) {
      return "";
    }
    if (choiceNo === result.correctChoiceNo) {
      return styles.correct;
    }
    return choiceNo === result.selectedChoiceNo ? styles.wrong : "";
  };

  return (
    <main className="screen pop">
      <img className="full-bg" src={classroom} alt="" />
      <div className={`banner ${styles.banner}`}>{label}：{quiz.question}</div>

      {quiz.choices.map((choice, index) => (
        <button
          key={choice.choiceNo}
          className={`${styles.option} ${optionState(choice.choiceNo)}`}
          style={{ top: 250 + index * 116 }}
          type="button"
          disabled={result !== null}
          onClick={() => onAnswer(choice.choiceNo)}
        >
          ・{choice.text}
        </button>
      ))}

      {result && (
        <>
          <div className={`${styles.stamp} ${result.isCorrect ? styles.stampCorrect : styles.stampWrong}`}>
            {result.isCorrect ? "正解！" : "不正解…"}
          </div>
          <p className={styles.points}>
            強化ポイント +{result.awardedPoints}Pt{result.autoAllocation && "（自動で振り分けました）"}
          </p>
          {result.autoAllocation && (
            <div className={`card ${styles.autoBox}`}>
              <b>自動振り分け</b>
              {STATUS_DEFS.filter(({ key }) => result.autoAllocation[key] > 0).map(({ key, name, step, unit }) => (
                <span key={key} className={styles.autoItem}>
                  {name}
                  <em>+{result.autoAllocation[key] * step}{unit ?? ""}</em>
                </span>
              ))}
            </div>
          )}
          <button className={`pill ${styles.nextButton}`} type="button" onClick={onNext}>
            次へ
          </button>
        </>
      )}
    </main>
  );
}

export default QuizScreen;

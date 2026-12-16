import styles from "./QuizScreen.module.css";
import classroom from "../assets/game/classroom.jpg";
import { DUMMY_QUIZ } from "../data/dummyData.js";

/*
result を渡すと正解・不正解を表示する（例：{ selectedIndex: 0, correctIndex: 2 }）．
 */
function QuizScreen({ quiz = DUMMY_QUIZ, result = null, onAnswer }) {
  const optionState = (index) => {
    if (!result) {
      return "";
    }
    if (index === result.correctIndex) {
      return styles.correct;
    }
    return index === result.selectedIndex ? styles.wrong : "";
  };

  const isCorrect = result && result.selectedIndex === result.correctIndex;

  return (
    <main className="screen pop">
      <img className="full-bg" src={classroom} alt="" />
      <div className={`banner ${styles.banner}`}>{quiz.label}：{quiz.question}</div>

      {quiz.choices.map((choice, index) => (
        <button
          key={choice}
          className={`${styles.option} ${optionState(index)}`}
          style={{ top: 250 + index * 116 }}
          type="button"
          disabled={result !== null}
          onClick={() => onAnswer(index)}
        >
          ・{choice}
        </button>
      ))}

      {result && (
        <div className={`${styles.stamp} ${isCorrect ? styles.stampCorrect : styles.stampWrong}`}>
          {isCorrect ? "正解！" : "不正解…"}
        </div>
      )}
    </main>
  );
}

export default QuizScreen;

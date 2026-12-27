import { useEffect, useState } from "react";
import GameStage from "./components/GameStage.jsx";
import LoginScreen from "./screens/LoginScreen.jsx";
import RegisterScreen from "./screens/RegisterScreen.jsx";
import TitleScreen from "./screens/TitleScreen.jsx";
import ModeSelectScreen from "./screens/ModeSelectScreen.jsx";
import TrainingProfessorSelectScreen from "./screens/TrainingProfessorSelectScreen.jsx";
import SkillSelectScreen from "./screens/SkillSelectScreen.jsx";
import TrainingScreen from "./screens/TrainingScreen.jsx";
import EventScreen from "./screens/EventScreen.jsx";
import QuizScreen from "./screens/QuizScreen.jsx";
import AllocationScreen from "./screens/AllocationScreen.jsx";
import TrainingResultScreen from "./screens/TrainingResultScreen.jsx";
import BattleProfessorSelectScreen from "./screens/BattleProfessorSelectScreen.jsx";
import MatchingScreen from "./screens/MatchingScreen.jsx";
import BattleScreen from "./screens/BattleScreen.jsx";
import BattleResultScreen from "./screens/BattleResultScreen.jsx";
import RankingScreen from "./screens/RankingScreen.jsx";
import { DUMMY_BATTLE_RESULT, DUMMY_QUIZ, DUMMY_RANKING, DUMMY_TRAINING } from "./data/dummyData.js";
import { PROFESSORS } from "./data/professors.js";

const SCREEN = Object.freeze({
  LOGIN: "login",
  REGISTER: "register",
  TITLE: "title",
  MODE_SELECT: "modeSelect",
  TRAINING_PROFESSOR_SELECT: "trainingProfessorSelect",
  SKILL_SELECT: "skillSelect",
  TRAINING: "training",
  EVENT: "event",
  QUIZ: "quiz",
  ALLOCATION: "allocation",
  TRAINING_RESULT: "trainingResult",
  BATTLE_PROFESSOR_SELECT: "battleProfessorSelect",
  MATCHING: "matching",
  BATTLE: "battle",
  BATTLE_RESULT: "battleResult",
  RANKING: "ranking",
});

/* 大イベント（クイズ）がある週．Db の quiz_answers の week IN (7, 14) に合わせている */
const FIXED_EVENT_WEEKS = { 7: "中間テスト", 14: "期末テスト" };

/* 開発中だけ、アドレスの最後に #training のように画面名を付けるとその画面から始められる */
const firstScreen = () => {
  const name = window.location.hash.slice(1);
  return import.meta.env.DEV && Object.values(SCREEN).includes(name) ? name : SCREEN.LOGIN;
};

function ScreenManager({ gameClient, onLogin, onRegister, onLogout }) {
  const [currentScreen, setCurrentScreen] = useState(firstScreen);
  const [previousScreen, setPreviousScreen] = useState(SCREEN.MODE_SELECT);
  const [loginError, setLoginError] = useState("");
  const [registerError, setRegisterError] = useState("");
  const [selectedTypeId, setSelectedTypeId] = useState("yamazaki");
  const [selectedSkillIds, setSelectedSkillIds] = useState(DUMMY_TRAINING.skillIds);
  const [week, setWeek] = useState(1);
  const [trainingStatus, setTrainingStatus] = useState(() => PROFESSORS["yamazaki"].baseStatus);
  const [event, setEvent] = useState(null);
  /* 選んだ選択肢のコメントと獲得ポイント（割り振り画面で使う） */
  const [eventResult, setEventResult] = useState(null);
  /* 選択肢ごとの選んだ回数（choiceId がキー）．育成を始めるたびに0に戻す */
  const [eventChoiceCounts, setEventChoiceCounts] = useState({});
  const [isMatched, setIsMatched] = useState(false);
  const [quiz, setQuiz] = useState(null);
  const [quizResult, setQuizResult] = useState(null);

  const moveToScreen = (screenName) => {
    if (screenName === SCREEN.MATCHING) {
      setIsMatched(false);
    }
    setPreviousScreen(currentScreen);
    setCurrentScreen(screenName);
  };

  useEffect(() => {
    if (import.meta.env.DEV) {
      window.history.replaceState(null, "", `#${currentScreen}`);
    }
  }, [currentScreen]);

  /* 仮：サーバとつなぐまでは、3秒でマッチングしたことにして対戦画面へ進む */
  useEffect(() => {
    if (currentScreen !== SCREEN.MATCHING) {
      return undefined;
    }
    const matchTimer = setTimeout(() => setIsMatched(true), 3000);
    const battleTimer = setTimeout(() => {
      gameClient.isMatching = false;
      setCurrentScreen(SCREEN.BATTLE);
    }, 4500);
    return () => {
      clearTimeout(matchTimer);
      clearTimeout(battleTimer);
    };
  }, [currentScreen]);

  const training = {
    ...DUMMY_TRAINING,
    typeId: selectedTypeId,
    status: trainingStatus,
    skillIds: selectedSkillIds,
    week,
  };
  const fixedEventName = FIXED_EVENT_WEEKS[week];

  /* 1週分の強化が終わったら次の週へ．最後の週なら育成結果へ */
  const moveToNextWeek = () => {
    if (week >= DUMMY_TRAINING.totalWeeks) {
      moveToScreen(SCREEN.TRAINING_RESULT);
      return;
    }
    setWeek(week + 1);
    moveToScreen(SCREEN.TRAINING);
  };

  /* ログイン中は gameClient のデータを渡す．#画面名 で直接開いたとき（未ログイン）は各画面のダミーを使う */
  const user = gameClient.user ?? undefined;
  const trainedProfessors = user ? gameClient.trainedProfessors : undefined;
  const battleProfessor = trainedProfessors?.find((item) => item.professorId === gameClient.selectedBattleProfessorId);
  const rankingRows = user ? [...DUMMY_RANKING.filter((row) => row.userId !== user.userId), user] : undefined;

  const renderScreen = () => {
    switch (currentScreen) {
      case SCREEN.REGISTER:
        return (
          <RegisterScreen
            onRegister={async (userId, password) => {
              setRegisterError("");
              const result = await onRegister(userId, password);

              if (result?.ok) {
                moveToScreen(SCREEN.TITLE);
              } else {
                setRegisterError(result?.error || "アカウント作成に失敗しました");
              }
            }}
            onMoveToLogin={() => moveToScreen(SCREEN.LOGIN)}
            errorMessage={registerError}
          />
        );

      case SCREEN.LOGIN:
        return (
          <LoginScreen
            onLogin={async (userId, password) => {
              setLoginError("");
              const result = await onLogin(userId, password);

              if (result?.ok) {
                moveToScreen(SCREEN.TITLE);
              } else {
                setLoginError(result?.error || "ログインに失敗しました");
              }
            }}
            onMoveToRegister={() => moveToScreen(SCREEN.REGISTER)}
            errorMessage={loginError}
          />
        );

      case SCREEN.TITLE:
        return (
          <TitleScreen
            userId={user?.userId}
            onStartGame={() => moveToScreen(SCREEN.MODE_SELECT)}
            onLogout={async () => {
              try {
                await onLogout();
              } catch (error) {
                console.error("ログアウト失敗:", error);
              }
              moveToScreen(SCREEN.LOGIN);
            }}
          />
        );

      case SCREEN.MODE_SELECT:
        return (
          <ModeSelectScreen
            user={user}
            trainedCount={trainedProfessors?.length}
            onSelectTraining={() => moveToScreen(SCREEN.TRAINING_PROFESSOR_SELECT)}
            onSelectBattle={() => moveToScreen(SCREEN.BATTLE_PROFESSOR_SELECT)}
            onOpenRanking={() => moveToScreen(SCREEN.RANKING)}
            onReturnToTitle={() => moveToScreen(SCREEN.TITLE)}
          />
        );

      case SCREEN.TRAINING_PROFESSOR_SELECT:
        return (
          <TrainingProfessorSelectScreen
            initialTypeId={selectedTypeId}
            onSelectProfessor={async (typeId) => {
              const result = await gameClient.selectTrainingProfessor(typeId);
              if (!result?.ok) {
                return;
              }

              setSelectedTypeId(typeId);
              moveToScreen(SCREEN.SKILL_SELECT);
            }}
            onBack={() => moveToScreen(SCREEN.MODE_SELECT)}
          />
        );

      case SCREEN.SKILL_SELECT:
        return (
          <SkillSelectScreen
            typeId={selectedTypeId}
            onDecideSkills={async (skillIds) => {
              const result = await gameClient.decideTrainingSkills(skillIds);

              if (!result?.ok) {
                return;
              }
              setSelectedSkillIds(skillIds);
              setWeek(1);
              gameClient.startTraining(PROFESSORS[selectedTypeId].baseStatus);
              setTrainingStatus(PROFESSORS[selectedTypeId].baseStatus);
              setEventChoiceCounts({});
              moveToScreen(SCREEN.TRAINING);
            }}
            onBack={() => moveToScreen(SCREEN.TRAINING_PROFESSOR_SELECT)}
          />
        );

      case SCREEN.TRAINING:
        return (
          <TrainingScreen
            training={training}
            fixedEvent={fixedEventName ? { name: fixedEventName, points: DUMMY_QUIZ.rewardPoints } : null}
            onSelectEvent={async (eventId) => {
              const result = await gameClient.selectEvent(eventId);
              if (!result?.ok) {
                return;
              }

              setEvent(result.event);
              moveToScreen(SCREEN.EVENT);
            }}
            onStartFixedEvent={async () => {
              const result = await gameClient.startFixedEvent();
              if (result?.ok) {
                setQuiz(result.quiz);
                setQuizResult(null);
                moveToScreen(SCREEN.QUIZ);
              }
            }}
            onQuitTraining={async () => {
              const result = await gameClient.quitTraining();
              if (result?.ok) {
                moveToScreen(SCREEN.MODE_SELECT);
              }
            }}
          />
        );

      case SCREEN.EVENT:
        return (
          <EventScreen
            event={event ?? undefined}
            counts={eventChoiceCounts}
            onSelectChoice={async (choiceIndex) => {
              const result = await gameClient.selectEventChoice(choiceIndex, training.status);
              if (!result?.ok) {
                return;
              }

              const { choiceId } = result.choice;
              setTrainingStatus(result.status);
              setEventResult({ comment: result.choice.comment, gainedPoints: result.gainedPoints });
              setEventChoiceCounts({ ...eventChoiceCounts, [choiceId]: (eventChoiceCounts[choiceId] ?? 0) + 1 });
              moveToScreen(SCREEN.ALLOCATION);
            }}
          />
        );

      case SCREEN.QUIZ:
        return (
          <QuizScreen
            quiz={quiz ?? undefined}
            label={fixedEventName}
            result={quizResult}
            onAnswer={async (choiceNo) => {
              const result = await gameClient.answerQuiz(choiceNo, training.status);
              if (result?.ok) {
                setQuizResult(result.result);
              }
            }}
            onNext={async () => {
              /* 不正解のときは自動で振り分けた結果を送り、割り振り画面を飛ばす */
              if (!quizResult?.autoAllocation) {
                moveToScreen(SCREEN.ALLOCATION);
                return;
              }
              const result = await gameClient.allocatePoints(quizResult.autoAllocation, training.status);
              if (result?.ok) {
                setTrainingStatus(result.status);
                moveToNextWeek();
              }
            }}
          />
        );

      case SCREEN.ALLOCATION:
        return (
          <AllocationScreen
            training={training}
            points={previousScreen === SCREEN.QUIZ ? quizResult?.awardedPoints : eventResult?.gainedPoints}
            message={previousScreen === SCREEN.EVENT && eventResult
              ? `${eventResult.comment} 強化ポイントを${eventResult.gainedPoints}Pt入手した。強化しましょう`
              : undefined}
            onAllocate={async (allocation) => {
              const result = await gameClient.allocatePoints(allocation, training.status);

              if (result?.ok) {
                setTrainingStatus(result.status);
                moveToNextWeek();
              }
            }}
          />
        );

      case SCREEN.TRAINING_RESULT:
        return (
          <TrainingResultScreen
            result={training}
            onSaveProfessor={async (professorName) => {
              const result = await gameClient.saveProfessor(professorName, training.status);
              if (result?.ok) {
                moveToScreen(SCREEN.MODE_SELECT);
              }
            }}
          />
        );

      case SCREEN.BATTLE_PROFESSOR_SELECT:
        return (
          <BattleProfessorSelectScreen
            professors={trainedProfessors}
            user={user}
            onRequestRandomMatch={async (professorId) => {
              const result = await gameClient.startRandomMatch(professorId);
              if (result?.ok) {
                moveToScreen(SCREEN.MATCHING);
              }
            }}
            onBack={() => moveToScreen(SCREEN.MODE_SELECT)}
          />
        );

      case SCREEN.MATCHING:
        return (
          <MatchingScreen
            isMatched={isMatched}
            onCancelMatch={async () => {
              await gameClient.cancelMatch();
              moveToScreen(SCREEN.BATTLE_PROFESSOR_SELECT);
            }}
          />
        );

      case SCREEN.BATTLE:
        return (
          <BattleScreen
            me={user}
            myProfessor={battleProfessor && { ...battleProfessor, hp: battleProfessor.status.hp, maxHp: battleProfessor.status.hp }}
            onSelectSkill={async (skillId) => {
              const result = await gameClient.selectBattleSkill(skillId);
              if (result?.ok) {
                moveToScreen(SCREEN.BATTLE_RESULT);
              }
            }}
            onSendReaction={async (reactionType) => {
              await gameClient.sendReaction(reactionType);
            }}
          />
        );

      case SCREEN.BATTLE_RESULT:
        return (
          <BattleResultScreen
            result={battleProfessor && { ...DUMMY_BATTLE_RESULT, myProfessorName: battleProfessor.name, rate: user.rate }}
            user={user}
            typeId={battleProfessor?.typeId}
            onBattleAgain={async () => {
              const result = await gameClient.startRandomMatch(gameClient.selectedBattleProfessorId);
              if (result?.ok) {
                moveToScreen(SCREEN.MATCHING);
              }
            }}
            onOpenRanking={() => moveToScreen(SCREEN.RANKING)}
            onReturnToTitle={() => moveToScreen(SCREEN.MODE_SELECT)}
          />
        );

      case SCREEN.RANKING:
        return (
          <RankingScreen
            rows={rankingRows}
            myUserId={user?.userId}
            onBack={() => moveToScreen(previousScreen)}
          />
        );

      default:
        return <p>指定された画面がありません。</p>;
    }
  };

  return <GameStage>{renderScreen()}</GameStage>;
}

export default ScreenManager;

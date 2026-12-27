import { DUMMY_EVENT_DETAILS, DUMMY_QUIZ, DUMMY_QUIZ_RESULT } from "./data/dummyData.js";
import { addStatus, applyAllocation, randomAllocation } from "./utils/status.js";

class GameClient {
  constructor(clientManagementConnection, applicationConnection = null) {
    this.connection = clientManagementConnection;
    this.clientManagementConnection = clientManagementConnection;
    this.applicationConnection = applicationConnection;
    this.user = null;
    this.token = null;
    this.trainedProfessors = [];
    this.resetTraining();
    this.selectedBattleProfessorId = null;
    this.isMatching = false;
    this.selectedBattleSkillId = null;
    this.lastBattleReaction = null;
    
  }

  // ユーザーIDとパスワードを使ってログインする処理
  async login(userId, password) {
    const result = await this.connection.send("LOGIN", {
      userId,
      password,
    });

    this.token = result.token ?? null;
    this.user = result.user;
    this.trainedProfessors = [...result.trainedProfessors];
    return {
      ok: true,
      ...result,
    };
  }

  // ログイン中のユーザー情報を削除してログアウトする処理
  async logout() {
    try {
      if (this.token) {
        await this.connection.send("LOGOUT", { token: this.token });
      }
    } finally {
      this.token = null;
      this.user = null;
      this.trainedProfessors = [];
    }
  }

  async sendClientManagementMessage(type, data = {}) {
    if (!this.clientManagementConnection) {
      throw new Error("クライアント管理サーバーの接続先が未設定です");
    }

    return this.clientManagementConnection.send(type, data);
  }

  async sendApplicationMessage(type, data = {}) {
    if (!this.applicationConnection) {
      throw new Error("アプリケーションサーバーの接続先が未設定です");
    }

    return this.applicationConnection.send(type, data);
  }


  // 入力されたユーザー情報を使ってアカウントを作成する処理
  async register(userId, password) {
    const result = await this.connection.send("REGISTER", {
      userId,
      password,
    });

    this.user = result.user;
    this.trainedProfessors = [...result.trainedProfessors];
    return {
      ok: true,
      ...result,
    };
  }

  // 育成する教授の種類を選択する処理
  async selectTrainingProfessor(professorTypeId) {
    this.selectedTrainingProfessorTypeId = professorTypeId;
    return { ok: true, professorTypeId };
  }

  // 育成で使用するスキルを決定する処理
  async decideTrainingSkills(skillIds) {
    this.selectedTrainingSkillIds = skillIds;
    return { ok: true, skillIds };

  }

  // 発生したイベントの選択肢を選ぶ処理
  // 仮：サーバとつなぐまではダミーのイベント内容を返す
  async selectEvent(eventId) {
    this.selectedEventId = eventId;
    this.currentEvent = DUMMY_EVENT_DETAILS[eventId];
    return { ok: true, eventId, event: this.currentEvent };
  }

  // イベントの選択肢を選び、その効果を能力値に反映する処理
  // 仮：サーバとつなぐまではクライアントで計算する（サーバができたら、サーバが返した能力値に置き換える）
  async selectEventChoice(choiceIndex, status = this.trainingStatus) {
    this.selectedEventChoiceIndex = choiceIndex;
    const event = this.currentEvent ?? DUMMY_EVENT_DETAILS[1];
    const choice = event.choices[choiceIndex];
    this.trainingStatus = addStatus(status, choice.up);
    return { ok: true, choiceIndex, choice, gainedPoints: event.points, status: this.trainingStatus };
  }

  // 固定イベントを開始する処理（仮：サーバとつなぐまではダミーの問題を出す）
  async startFixedEvent() {
    this.fixedEventStarted = true;
    this.currentQuiz = DUMMY_QUIZ;
    return { ok: true, quiz: this.currentQuiz };
  }

  // クイズの選択肢に回答する処理（choiceNo は1始まり）
  // 不正解なら、獲得ポイントをクライアント側で自動割り振りする（送信は allocatePoints で行う）
  // 仮：サーバとつなぐまではダミーの正解番号で判定する
  async answerQuiz(choiceNo, status = this.trainingStatus) {
    this.quizAnswerChoiceNo = choiceNo;
    const { correctChoiceNo } = DUMMY_QUIZ_RESULT;
    const isCorrect = choiceNo === correctChoiceNo;
    const awardedPoints = (this.currentQuiz ?? DUMMY_QUIZ).rewardPoints;
    const result = {
      selectedChoiceNo: choiceNo,
      correctChoiceNo,
      isCorrect,
      awardedPoints,
      autoAllocation: isCorrect ? null : randomAllocation(awardedPoints, status),
    };
    return { ok: true, result };
  }

  // 育成を始めるときに能力値を初期値にする処理
  startTraining(baseStatus) {
    this.trainingStatus = baseStatus;
  }

  // 教授の能力値にポイントを割り振る処理
  // 仮：サーバとつなぐまではクライアントで計算する（サーバができたら、サーバが返した能力値に置き換える）
  async allocatePoints(allocation, status = this.trainingStatus) {
    this.trainingAllocation = allocation;
    this.trainingStatus = applyAllocation(status, allocation);
    return { ok: true, allocation, status: this.trainingStatus };
  }

  // 育成した教授に名前を付けて保存する処理
  async saveProfessor(professorName, status = this.trainingStatus) {
    this.trainingStatus = status;

    const professor = {
      professorId: this.trainedProfessors.length + 1,
      typeId: this.selectedTrainingProfessorTypeId,
      name: professorName,
      status: this.trainingStatus,
      skillIds: this.selectedTrainingSkillIds,
      record: { wins: 0, losses: 0, draws: 0 },
    };

    this.trainedProfessors.push(professor);
    this.resetTraining();
    return { ok: true, professor };
  }

  // 育成を中断する処理（途中までの育成データは保存しない）
  // 仮：サーバとつないだら QUIT_TRAINING を送る
  async quitTraining() {
    this.resetTraining();
    return { ok: true };
  }

  // 育成中の状態を空に戻す処理
  resetTraining() {
    this.selectedTrainingProfessorTypeId = null;
    this.selectedTrainingSkillIds = [];
    this.selectedEventId = null;
    this.currentEvent = null;
    this.selectedEventChoiceIndex = null;
    this.fixedEventStarted = false;
    this.currentQuiz = null;
    this.quizAnswerChoiceNo = null;
    this.trainingAllocation = null;
    this.trainingStatus = null;
  }

  // 使用する教授を指定してランダムマッチを開始する処理
  async startRandomMatch(professorId) {
    this.selectedBattleProfessorId = professorId;
    this.isMatching = true;
    return { ok: true, professorId };
  }

  // ランダムマッチをキャンセルする処理
  async cancelMatch() {
    this.isMatching = false;
    return { ok: true };
  }

  // 対戦中に使用するスキルを選択する処理
  async selectBattleSkill(skillId) {
    this.selectedBattleSkillId = skillId;
    return { ok: true, skillId };
  }

  // 対戦相手へリアクションを送信する処理
  async sendReaction(reactionType) {
    this.lastBattleReaction = reactionType;
    return { ok: true, reactionType };
  }


}

export default GameClient;
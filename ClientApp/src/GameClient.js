import { MessageType as T } from "../../SharedMessage/MessageType.js";
import { STATUS_KEYS } from "./utils/status.js";

// 画面の criticalRate などをサーバーの CRITICAL_RATE 形式に対応させる。
const statusCode = (key) => key.replace(/[A-Z]/g, "_$&").toUpperCase();

class GameClient {
  constructor(clientManagementConnection, applicationConnection = null) {
    this.clientManagementConnection = clientManagementConnection;
    this.applicationConnection = applicationConnection;
    this.clearSession();

    // 管理サーバーとの接続が切れると、その接続のトークンは失効する。
    if (this.clientManagementConnection) {
      this.clientManagementConnection.onDisconnect = () => this.clearSession();
    }
  }

  clearSession() {
    this.user = null;
    this.token = null;
    this.trainedProfessors = [];
    this.resetTraining();
    this.selectedBattleProfessorId = null;
    this.isMatching = false;
    this.selectedBattleSkillId = null;
    this.lastBattleReaction = null;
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

  async login(userId, password) {
    const result = await this.sendClientManagementMessage(T.LOGIN, { userId, password });
    this.token = result.token ?? null;
    this.user = result.user;
    this.trainedProfessors = [...result.trainedProfessors];
    return { ok: true, ...result };
  }

  async register(userId, password) {
    const result = await this.sendClientManagementMessage(T.REGISTER, { userId, password });
    this.token = result.token ?? null;
    this.user = result.user;
    this.trainedProfessors = [...result.trainedProfessors];
    return { ok: true, ...result };
  }

  // 管理サーバーが発行したトークンをアプリケーションサーバーに送る。
  async verifyToken() {
    const token = this.token;
    if (!token) return false;

    const result = await this.sendApplicationMessage(T.VERIFY_TOKEN, { token });
    // 応答を待つ間にログアウトした場合は、古い検証結果を使わない。
    return this.token === token && result?.valid === true;
  }

  async logout() {
    try {
      if (this.token) {
        await this.sendClientManagementMessage(T.LOGOUT, { token: this.token });
      }
    } finally {
      this.clearSession();
    }
  }



  async selectTrainingProfessor(professorTypeId) {
    this.selectedTrainingProfessorTypeId = professorTypeId;
    return { ok: true, professorTypeId };
  }

  async decideTrainingSkills(skillIds) {
    this.selectedTrainingSkillIds = skillIds;
    return { ok: true, skillIds };
  }

  // TODO: 通信仕様の確定後、サーバーから受け取った育成状態を保持する
  // updateTraining(state) を実装予定。

  async startTraining() {
    return this.sendApplicationMessage(T.START_TRAINING, {
      typeId: this.selectedTrainingProfessorTypeId,
      skillIds: this.selectedTrainingSkillIds,
    });
  }

  async selectEvent() {
    const { name, choices } = await this.sendApplicationMessage(T.START_EVENT);
    this.currentEvent = {
      title: name,
      choices: choices.map((label, index) => ({ label, choiceId: JSON.stringify([name, index]) })),
    };
    return { ok: true, event: this.currentEvent };
  }

  async selectEventChoice(index) {
    const choice = this.currentEvent.choices[index];
    const state = await this.sendApplicationMessage(T.SELECT_CHOICE, { index });
    this.currentEvent = null;
    return { ok: true, ...state, status: state.professor, choice: { ...choice, comment: state.comment } };
  }

  async startFixedEvent() {
    const { question, choices } = await this.sendApplicationMessage(T.START_QUIZ);
    const quiz = { question, choices: choices.map((text, index) => ({ text, choiceNo: index + 1 })) };
    return { ok: true, quiz };
  }

  async answerQuiz(choiceNo) {
    // 画面は1始まり、サーバーは0始まり。
    const state = await this.sendApplicationMessage(T.ANSWER_QUIZ, { index: choiceNo - 1 });
    const autoAllocation = state.correct ? null : Object.fromEntries(
      STATUS_KEYS.map((key) => [key, state.allocation[statusCode(key)] ?? 0])
    );
    return {
      ok: true,
      result: {
        ...state,
        selectedChoiceNo: choiceNo,
        correctChoiceNo: state.correct ? choiceNo : null,
        isCorrect: state.correct,
        awardedPoints: autoAllocation
          ? Object.values(autoAllocation).reduce((sum, value) => sum + value, 0)
          : state.points,
        autoAllocation,
      },
    };
  }

  async allocatePoints(allocation) {
    const state = await this.sendApplicationMessage(T.ALLOCATE, {
      allocation: Object.fromEntries(Object.entries(allocation).map(([key, value]) => [statusCode(key), value])),
    });
    return { ok: true, ...state, status: state.professor };
  }

  async saveProfessor(professorName, status) {
    const name = professorName.trim();
    const { professorId } = await this.sendApplicationMessage(T.TRAINING_FINISH, { name });
    const professor = {
      professorId,
      typeId: this.selectedTrainingProfessorTypeId,
      name,
      status,
      skillIds: this.selectedTrainingSkillIds,
      record: { wins: 0, losses: 0, draws: 0 },
    };
    this.trainedProfessors.push(professor);
    this.resetTraining();
    return { ok: true, professor };
  }

  async quitTraining() {
    await this.sendApplicationMessage(T.QUIT_TRAINING);
    this.resetTraining();
    return { ok: true };
  }

  resetTraining() {
    this.selectedTrainingProfessorTypeId = null;
    this.selectedTrainingSkillIds = [];
    this.currentEvent = null;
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

class GameClient {
  constructor(connection) {
    this.connection = connection;
    this.user = null;
    this.trainedProfessors = [];
    this.selectedTrainingProfessorTypeId = null;
    this.selectedTrainingSkillIds = [];
    this.selectedEventId = null;
    this.selectedEventChoiceIndex = null;
    this.fixedEventStarted = false;
    this.quizAnswerIndex = null;
    this.trainingAllocation = null;
    this.trainingStatus = null;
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

    this.user = result.user;
    this.trainedProfessors = [...result.trainedProfessors];
    return {
      ok: true,
      ...result,
    };
  }

  // ログイン中のユーザー情報を削除してログアウトする処理
  logout() {
    this.user = null;
    this.trainedProfessors = [];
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
  async selectEvent(eventId) {
    this.selectedEventId = eventId;
    return { ok: true, eventId };
  }

  async selectEventChoice(choiceIndex) {
    this.selectedEventChoiceIndex = choiceIndex;
    return { ok: true, choiceIndex };
  }

  // 固定イベントを開始する処理
  async startFixedEvent() {
    this.fixedEventStarted = true;
    return { ok: true };

  }

  // クイズの選択肢に回答する処理
  async answerQuiz(choiceIndex) {
    this.quizAnswerIndex = choiceIndex;
    return { ok: true, choiceIndex };

  }

  // 教授の能力値にポイントを割り振る処理
  async allocatePoints(allocation) {
    this.trainingAllocation = allocation;
    return { ok: true, allocation };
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
    return { ok: true, professor };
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
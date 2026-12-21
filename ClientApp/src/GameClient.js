class GameClient {
  constructor(connection) {
    this.connection = connection;
    this.user = null;
    this.trainedProfessors = [];
  }

  async login(userId, password) {
    const result = await this.connection.login(userId, password);

    this.user = result.user;
    this.trainedProfessors = result.trainedProfessors;
    return { ok: true, ...result };
  }

  logout() {
    this.user = null;
    this.trainedProfessors = [];
  }
}

export default GameClient;
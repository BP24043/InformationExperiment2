import {
  DUMMY_TRAINED_PROFESSORS,
  DUMMY_USER,
} from "../data/dummyData.js";

class ServerConnection {
  async send(type, payload = {}) {
    if (type === "LOGIN") {
      return this.login(payload.userId, payload.password);
    }

    if (type === "REGISTER") {
      return this.register(payload.userId, payload.password);
    }

    throw new Error(`未対応のメッセージタイプです: ${type}`);
  }

  async register(userId, password) {
    const accounts = JSON.parse(localStorage.getItem("gameAccounts") || "[]");

    if (accounts.some((account) => account.userId === userId)) {
      throw new Error("このユーザーIDは既に使用されています");
    }

    accounts.push({ userId, password });
    localStorage.setItem("gameAccounts", JSON.stringify(accounts));

    return {
      user: { ...DUMMY_USER, userId },
      trainedProfessors: [],
    };
  }

  async login(userId, password) {
    const accounts = JSON.parse(localStorage.getItem("gameAccounts") || "[]");

    if (accounts.length > 0) {
      const account = accounts.find((item) => item.userId === userId);

      if (!account || account.password !== password) {
        throw new Error("ユーザーIDまたはパスワードが正しくありません");
      }
    }

    return {
      user: { ...DUMMY_USER, userId },
      trainedProfessors: DUMMY_TRAINED_PROFESSORS,
    };
  }
}

export default ServerConnection;
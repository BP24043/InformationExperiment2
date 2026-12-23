import {
  DUMMY_TRAINED_PROFESSORS,
  DUMMY_USER,
} from "../data/dummyData.js";

class ServerConnection {
  constructor(url = import.meta.env.VITE_WS_URL || "ws://localhost:8080") {
    this.url = url;
    this.socket = null;
    //結果待ちのメッセージ
    this.pending = new Map();
    //接続完了待ちのPromise
    this.connectionPromise = null;
  }

  async send(type, payload = {}) {
    if (type === "LOGIN") {
      return this.login(payload.userId, payload.password);
    }

    if (type === "REGISTER") {
      return this.register(payload.userId, payload.password);
    }

    return this.sendToServer(type, payload);
  }

  connect() {
    if (this.socket?.readyState === WebSocket.OPEN) {
      return Promise.resolve();
    }

    if (this.connectionPromise) {
      return this.connectionPromise;
    }

    this.connectionPromise = new Promise((resolve, reject) => {
      try {
        this.socket = new WebSocket(this.url);

        this.socket.addEventListener("open", () => {
          resolve();
        });

        this.socket.addEventListener("message", (event) => {
          let message;

          try {
            message = JSON.parse(event.data);
          } catch {
            this.rejectPending(new Error("サーバーから不正なメッセージを受信しました"));
            return;
          }

          const pending = this.pending.get(message.type);
          if (!pending) {
            return;
          }

          this.pending.delete(message.type);
          if (message.type === "ERROR") {
            pending.reject(new Error(message.data?.message || "サーバー処理に失敗しました"));
          } else {
            pending.resolve(message.data);
          }
        });

        this.socket.addEventListener("error", () => {
          reject(new Error("サーバーへの接続に失敗しました"));
        });

        this.socket.addEventListener("close", () => {
          this.rejectPending(new Error("サーバーとの接続が切断されました"));
          this.socket = null;
          this.connectionPromise = null;
        });
      } catch {
        reject(new Error("サーバーへの接続を開始できませんでした"));
      }
    });

    this.connectionPromise.finally(() => {
      if (this.socket?.readyState !== WebSocket.OPEN) {
        this.connectionPromise = null;
      }
    }).catch(() => {
      this.connectionPromise = null;
    });

    return this.connectionPromise;
  }

  rejectPending(error) {
    for (const pending of this.pending.values()) {
      pending.reject(error);
    }
    this.pending.clear();
  }

  async sendToServer(type, payload) {
    await this.connect();

    return new Promise((resolve, reject) => {
      this.pending.set(type, { resolve, reject });
      this.socket.send(JSON.stringify({ type, data: payload }));
    });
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
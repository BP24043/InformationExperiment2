import { WebSocket } from "ws";

class SessionController {
  constructor(ws, authManager, tokenManager, clientManager) {
    this.ws = ws;
    this.authManager = authManager;
    this.tokenManager = tokenManager;
    this.clientManager = clientManager;
    this.token = null;
  }

  send(type, data = {}) {
    if (this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type, data }));
    }
  }
  
  async handleMessage(raw) {
    let message;

    try {
      message = JSON.parse(raw.toString());
    } catch {
      this.send("ERROR", { message: "不正なメッセージ形式です" });
      return;
    }

    const { type, data = {} } = message;

    try {
      switch (type) {
        case "REGISTER": {
          const account = await this.authManager.register(data.userId, data.password);
          // 登録後はそのままタイトル画面に進むため、ログイン状態にする。
          if (this.ws.readyState !== WebSocket.OPEN) return;
          this.tokenManager.revoke(this.token);
          this.token = this.tokenManager.create(account.userId);
          this.send("REGISTER", {
            token: this.token,
            user: { userId: account.userId },
            trainedProfessors: [],
          });
          break;
        }
        case "LOGIN": {
          const login = await this.authManager.login(data.userId, data.password);
          if (this.ws.readyState !== WebSocket.OPEN) {
            this.tokenManager.revoke(login.token);
            return;
          }
          this.tokenManager.revoke(this.token);
          this.token = login.token;
          this.send("LOGIN", {
            token: login.token,
            user: { userId: login.account.userId },
            trainedProfessors: [],
          });
          break;
        }
        case "VERIFY_TOKEN": {
          const result = this.tokenManager.verify(data.token);
          if (!result) {
            this.send("ERROR", { message: "トークンが無効です" });
            break;
          }

          this.send("VERIFY_TOKEN", {
            valid: true,
            user: { userId: result.userId },
          });
          break;
        }
        case "LOGOUT":
          if (!this.token || data.token !== this.token) {
            this.send("ERROR", { message: "トークンが無効です" });
            break;
          }
          this.tokenManager.revoke(this.token);
          this.token = null;
          this.send("LOGOUT", { ok: true });
          break;
        default:
          this.send("ERROR", { message: "不明なメッセージです" });
      }
    } catch (error) {
      this.send("ERROR", {
        message: error.message || "認証処理に失敗しました",
      });
    }
  }

  onDisconnect() {
    this.tokenManager.revoke(this.token);
    this.token = null;
    this.clientManager.remove(this.ws);
  }
}

export { SessionController };

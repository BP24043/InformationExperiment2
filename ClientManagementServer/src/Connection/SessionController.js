import { WebSocket } from "ws";
import { MessageType as T } from "../../../SharedMessage/MessageType.js";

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
      this.send(T.ERROR, { message: "不正なメッセージ形式です" });
      return;
    }

    const { type, data = {} } = message;

    try {
      switch (type) {
        case T.REGISTER: {
          const account = await this.authManager.register(data.userId, data.password);
          // 登録後はそのままタイトル画面に進むため、ログイン状態にする。
          if (this.ws.readyState !== WebSocket.OPEN) return;
          this.tokenManager.revoke(this.token);
          this.token = this.tokenManager.create(account.userId);
          this.send(T.REGISTER, {
            token: this.token,
            user: { userId: account.userId },
            trainedProfessors: [],
          });
          break;
        }
        case T.LOGIN: {
          const login = await this.authManager.login(data.userId, data.password);
          if (this.ws.readyState !== WebSocket.OPEN) {
            this.tokenManager.revoke(login.token);
            return;
          }
          this.tokenManager.revoke(this.token);
          this.token = login.token;
          this.send(T.LOGIN, {
            token: login.token,
            user: { userId: login.account.userId },
            trainedProfessors: [],
          });
          break;
        }
        case T.VERIFY_TOKEN: {
          const result = this.tokenManager.verify(data.token);
          if (!result) {
            this.send(T.ERROR, { message: "トークンが無効です" });
            break;
          }

          // アプリケーションサーバーからの検証接続は、失効時に閉じる。
          if (data.watch === true) {
            this.stopWatching?.();
            this.stopWatching = this.tokenManager.onRevoke(data.token, () => this.ws.close(1008));
          }
          this.send(T.VERIFY_TOKEN, {
            valid: true,
            user: { userId: result.userId },
          });
          break;
        }
        case T.LOGOUT:
          if (!this.token || data.token !== this.token) {
            this.send(T.ERROR, { message: "トークンが無効です" });
            break;
          }
          this.tokenManager.revoke(this.token);
          this.token = null;
          this.send(T.LOGOUT, { ok: true });
          break;
        default:
          this.send(T.ERROR, { message: "不明なメッセージです" });
      }
    } catch (error) {
      this.send(T.ERROR, {
        message: error.message || "認証処理に失敗しました",
      });
    }
  }

  onDisconnect() {
    this.stopWatching?.();
    this.tokenManager.revoke(this.token);
    this.token = null;
    this.clientManager.remove(this.ws);
  }
}

export { SessionController };

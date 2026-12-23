import { randomBytes } from "node:crypto";

class TokenManager {
  constructor() {
    this.tokens = new Map();
  }

  //トークンを発行し、ユーザーIDとともに保存
  create(userId) {
    const token = randomBytes(24).toString("hex");
    this.tokens.set(token, userId);
    return token;
  }

  //トークンからユーザーIDを取得
  verify(token) {
    const userId = this.tokens.get(token);
    return userId ? { valid: true, userId } : null;
  }

  //指定したトークンを削除　SessionControllerのログアウト
  revoke(token) {
    return this.tokens.delete(token);
  }

  //ユーザーの全トークンを削除
  revokeByUserId(userId) {
    for (const [token, tokenUserId] of this.tokens) {
      if (tokenUserId === userId) {
        this.tokens.delete(token);
      }
    }
  }
}

export { TokenManager };

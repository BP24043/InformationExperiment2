import { randomBytes } from "node:crypto";

class TokenManager {
  constructor() {
    this.tokens = new Map();
  }

  //トークンを発行し、ユーザーIDとともに保存
  create(userId) {
    const token = randomBytes(24).toString("hex");
    this.tokens.set(token, { userId, revoked: new AbortController() });
    return token;
  }

  //トークンからユーザーIDを取得
  verify(token) {
    const entry = this.tokens.get(token);
    return entry ? { valid: true, userId: entry.userId } : null;
  }

  onRevoke(token, handler) {
    const { signal } = this.tokens.get(token).revoked;
    signal.addEventListener("abort", handler, { once: true });
    return () => signal.removeEventListener("abort", handler);
  }

  //指定したトークンを削除　SessionControllerのログアウト
  revoke(token) {
    const entry = this.tokens.get(token);
    if (!entry) return false;
    this.tokens.delete(token);
    entry.revoked.abort();
    return true;
  }

  //ユーザーの全トークンを削除
  revokeByUserId(userId) {
    for (const [token, entry] of this.tokens) {
      if (entry.userId === userId) {
        this.revoke(token);
      }
    }
  }
}

export { TokenManager };

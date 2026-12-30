import {
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import { Account } from "../Account.js";

class AuthManager {
  constructor(accountDBAccessor, tokenManager) {
    this.accountDBAccessor = accountDBAccessor;
    this.tokenManager = tokenManager;
  }

  isValidUserId(userId) {
    return typeof userId === "string"
      && /^[A-Za-z0-9_]{3,16}$/.test(userId);
  }

  isValidPassword(password) {
    return typeof password === "string"
      && password.length >= 8
      && /^[\x21-\x7e]+$/.test(password)
      && /[A-Za-z]/.test(password)
      && /[0-9]/.test(password);
  }

  hashPassword(password, salt) {
    return scryptSync(password, salt, 64).toString("hex");
  }

  //入力されたパスワードをハッシュ化し、保存済みハッシュと比較
  passwordMatches(password, account) {
    const givenHash = Buffer.from(this.hashPassword(password, account.salt), "hex");
    const expectedHash = Buffer.from(account.passwordHash, "hex");

    return givenHash.length === expectedHash.length
      && timingSafeEqual(givenHash, expectedHash);
  }

  async register(userId, password) {
    if (!this.isValidUserId(userId)) {
      throw new Error("ユーザーIDは半角英数字またはアンダーバーで3〜16文字にしてください");
    }

    if (!this.isValidPassword(password)) {
      throw new Error("パスワードは英字と数字を含む8文字以上の半角文字にしてください");
    }

    const existingAccount = await this.accountDBAccessor.findByUserId(userId);
    if (existingAccount) {
      throw new Error("このユーザーIDは既に使用されています");
    }

    const salt = randomBytes(16).toString("hex");
    const account = new Account(
      userId,
      this.hashPassword(password, salt),
      salt
    );

    const createdAccount = await this.accountDBAccessor.create(account);
    if (!createdAccount) {
      throw new Error("このユーザーIDは既に使用されています");
    }

    return createdAccount;
  }

  async login(userId, password) {
    const account = await this.accountDBAccessor.findByUserId(userId);

    if (!account || !this.passwordMatches(password || "", account)) {
      throw new Error("ユーザーIDまたはパスワードが正しくありません");
    }

    return {
      account,
      token: this.tokenManager.create(account.userId),
    };
  }
}

export { AuthManager };

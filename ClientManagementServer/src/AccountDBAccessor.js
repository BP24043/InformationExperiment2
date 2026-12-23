import { Account } from "./Account.js";

class AccountDBAccessor {
  constructor() {
    //現在はメモリ上のMapへ保存　後にDBへ
    this.accounts = new Map();
  }

  async findByUserId(userId) {
    return this.accounts.get(userId) || null;
  }

  //アカウントを保存
  async create(account) {
    if (!(account instanceof Account)) {
      throw new TypeError("Accountオブジェクトが必要です");
    }

    if (this.accounts.has(account.userId)) {
      return null;
    }

    this.accounts.set(account.userId, account);
    return account;
  }
}

export { AccountDBAccessor };

import mysql from "mysql2/promise";
import { Account } from "./Account.js";

class AccountDBAccessor {
  constructor() {
    this.pool = mysql.createPool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE,
      waitForConnections: true,
      connectionLimit: 10,
    });
  }

  async findByUserId(userId) {
    const [rows] = await this.pool.execute(
      "SELECT user_id, password_hash FROM users WHERE user_id = ?",
      [userId]
    );

    if (rows.length === 0) {
      return null;
    }

    const [salt, passwordHash] = rows[0].password_hash.split(":");
    if (!salt || !passwordHash) {
      return null;
    }

    return new Account(rows[0].user_id, passwordHash, salt);
  }

  //アカウントを保存
  async create(account) {
    if (!(account instanceof Account)) {
      throw new TypeError("Accountオブジェクトが必要です");
    }

    try {
      await this.pool.execute(
        "INSERT INTO users (user_id, password_hash) VALUES (?, ?)",
        [account.userId, `${account.salt}:${account.passwordHash}`]
      );
      return account;
    } catch (error) {
      if (error.code === "ER_DUP_ENTRY") {
        return null;
      }
      throw error;
    }

  }
}

export { AccountDBAccessor };

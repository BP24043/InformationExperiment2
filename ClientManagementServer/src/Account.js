class Account {
  constructor(userId, passwordHash, salt) {
    this.userId = userId;
    this.passwordHash = passwordHash;
    this.salt = salt;
  }
}

export { Account };

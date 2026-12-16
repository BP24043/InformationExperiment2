import { useState } from "react";
import styles from "./LoginScreen.module.css";
import logo from "../assets/game/logo.webp";
import sparkle from "../assets/icons/deco_sparkle.svg";
import CroppedImage from "../components/CroppedImage.jsx";
import { PROFESSORS } from "../data/professors.js";

function LoginScreen({
  onLogin,
  onMoveToRegister,
  errorMessage,
}) {
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();

    if (userId === "" || password === "") {
      return;
    }

    onLogin(userId, password);
  };

  return (
    <main className={`screen pop ${styles.screen}`}>
      <img className={styles.sparkle} src={sparkle} alt="" />
      <span className={styles.gem} />
      <span className={styles.dot} />
      <img className={styles.logo} src={logo} alt="教授娘" />
      <CroppedImage className={styles.miyoshi} src={PROFESSORS.miyoshi.images.front} crop={{ top: 1.83, right: 15, bottom: 7.17, left: 15 }} />
      <CroppedImage className={`${styles.yamazaki} flip`} src={PROFESSORS.yamazaki.images.front} crop={{ top: 5.5, right: 15, bottom: 8.08, left: 15 }} />

      <form className={`card ${styles.card}`} onSubmit={handleSubmit}>
        <h1 className={styles.title}>ログイン</h1>
        <p className={styles.lead}>ユーザーIDとパスワードを入力してください</p>

        <label className={styles.labelId} htmlFor="userId">ユーザーID</label>
        <input
          id="userId"
          className={styles.inputId}
          type="text"
          placeholder="IDを入力"
          autoComplete="off"
          value={userId}
          onChange={(event) => setUserId(event.target.value)}
        />

        <label className={styles.labelPassword} htmlFor="password">パスワード</label>
        <input
          id="password"
          className={styles.inputPassword}
          type="password"
          placeholder="パスワードを入力"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />

        {/* エラーメッセージがある場合表示する */}
        {errorMessage && <p className={styles.error}>{errorMessage}</p>}

        <button className={`pill ${styles.loginButton}`} type="submit">ログイン</button>

        <p className={styles.divider}>はじめての方</p>

        <button className={`pill yellow ${styles.registerButton}`} type="button" onClick={onMoveToRegister}>
          新規登録
        </button>
      </form>
    </main>
  );
}

export default LoginScreen;

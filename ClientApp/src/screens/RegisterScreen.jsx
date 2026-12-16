import { useState } from "react";
import styles from "./RegisterScreen.module.css";
import logo from "../assets/game/logo.webp";
import sparkle from "../assets/icons/deco_sparkle.svg";
import CroppedImage from "../components/CroppedImage.jsx";
import { PROFESSORS } from "../data/professors.js";

const USER_ID_PATTERN = /^[A-Za-z0-9_]{3,16}$/;

/* パスワードの条件（英字・数字・8文字以上・半角のみ） */
const checkPassword = (password) => ({
  hasAlphabet: /[A-Za-z]/.test(password),
  hasNumber: /[0-9]/.test(password),
  isLongEnough: password.length >= 8,
  isAscii: /^[\x21-\x7e]*$/.test(password),
});

function RuleMark({ ok, children }) {
  return <span className={ok ? styles.ok : styles.ng}>{ok ? "✓" : "✕"} {children}</span>;
}

function RegisterScreen({ onRegister, onMoveToLogin, errorMessage }) {
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");

  const isUserIdValid = USER_ID_PATTERN.test(userId);
  const passwordCheck = checkPassword(password);
  const isPasswordValid = Object.values(passwordCheck).every(Boolean);
  const isConfirmed = passwordConfirm !== "" && password === passwordConfirm;
  const canRegister = isUserIdValid && isPasswordValid && isConfirmed;

  const inputState = (value, ok) => (value === "" ? "" : ok ? styles.good : styles.bad);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!canRegister) {
      return;
    }
    onRegister(userId, password);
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
        <h1 className={styles.title}>新規登録</h1>
        <p className={styles.lead}>ユーザーIDとパスワードを決めてください</p>

        <label className={styles.labelId} htmlFor="registerUserId">ユーザーID</label>
        <input
          id="registerUserId"
          className={`${styles.inputId} ${inputState(userId, isUserIdValid)}`}
          type="text"
          placeholder="半角英数字 3〜16文字"
          maxLength={16}
          autoComplete="off"
          value={userId}
          onChange={(event) => setUserId(event.target.value)}
        />
        <p className={styles.ruleId}>
          {userId === ""
            ? "※半角英数字と _（アンダーバー）で3〜16文字。登録済みのIDは使えません"
            : <RuleMark ok={isUserIdValid}>{isUserIdValid ? "形式OK（重複はサーバで確認します）" : "半角英数字と _ で3〜16文字にしてください"}</RuleMark>}
        </p>

        <label className={styles.labelPassword} htmlFor="registerPassword">パスワード</label>
        <input
          id="registerPassword"
          className={`${styles.inputPassword} ${inputState(password, isPasswordValid)}`}
          type="password"
          placeholder="英字と数字を含む8文字以上"
          maxLength={32}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <p className={styles.rulePassword}>
          ※英字と数字の両方が必要です
          <RuleMark ok={passwordCheck.hasAlphabet}>英字</RuleMark>{" "}
          <RuleMark ok={passwordCheck.hasNumber}>数字</RuleMark>{" "}
          <RuleMark ok={passwordCheck.isLongEnough}>8文字以上</RuleMark>
          {!passwordCheck.isAscii && <> <RuleMark ok={false}>半角のみ</RuleMark></>}
        </p>

        <label className={styles.labelConfirm} htmlFor="registerPasswordConfirm">パスワード（確認）</label>
        <input
          id="registerPasswordConfirm"
          className={`${styles.inputConfirm} ${inputState(passwordConfirm, isConfirmed)}`}
          type="password"
          placeholder="もう一度入力"
          maxLength={32}
          value={passwordConfirm}
          onChange={(event) => setPasswordConfirm(event.target.value)}
        />
        <p className={styles.ruleConfirm}>
          {passwordConfirm !== "" && <RuleMark ok={isConfirmed}>{isConfirmed ? "一致しています" : "一致しません"}</RuleMark>}
        </p>

        {errorMessage && <p className={styles.error}>{errorMessage}</p>}

        <button className={`pill ${styles.registerButton}`} type="submit" disabled={!canRegister}>
          登録する
        </button>

        <button className={styles.backLink} type="button" onClick={onMoveToLogin}>
          ＜ ログイン画面に戻る
        </button>
      </form>
    </main>
  );
}

export default RegisterScreen;

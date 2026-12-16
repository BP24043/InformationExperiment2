import styles from "./TitleScreen.module.css";
import logo from "../assets/game/logo.webp";
import userIcon from "../assets/icons/icon_user.svg";
import CroppedImage from "../components/CroppedImage.jsx";
import { PROFESSORS } from "../data/professors.js";

function TitleScreen({ userId = "yuuki", onStartGame, onLogout }) {
  return (
    <main className={`screen pop ${styles.screen}`}>
      <CroppedImage className={styles.miyoshi} src={PROFESSORS.miyoshi.images.back} crop={{ top: 3.5, right: 15, bottom: 45.25, left: 31.33 }} />
      <CroppedImage className={styles.yamazaki} src={PROFESSORS.yamazaki.images.side} crop={{ top: 5, right: 26.33, bottom: 36.75, left: 15 }} />
      <img className={styles.logo} src={logo} alt="教授娘" />

      <button className={`pill ${styles.startButton}`} type="button" onClick={onStartGame}>
        ゲームを始める
      </button>

      <button className={styles.logoutButton} type="button" onClick={onLogout}>
        ログアウト
      </button>

      <div className={styles.whoBox}>
        <span className={styles.avatar}>
          <img className={styles.avatarIcon} src={userIcon} alt="" />
        </span>
        <span className={styles.whoLabel}>ログイン中</span>
        <span className={styles.whoName}>[{userId}]</span>
      </div>
    </main>
  );
}

export default TitleScreen;

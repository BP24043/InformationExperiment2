import { useState } from "react";
import LoginScreen from "./screens/LoginScreen.jsx";
import RegisterScreen from "./screens/RegisterScreen.jsx";

const SCREEN = Object.freeze({
  LOGIN: "login",
  REGISTER: "register",
});

function ScreenManager({ onLogin }) {
  const [currentScreen, setCurrentScreen] = useState(SCREEN.LOGIN);

  const moveToScreen = (screenName) => {
    setCurrentScreen(screenName);
  };

  switch (currentScreen) {
    case SCREEN.REGISTER:
      return (
        <RegisterScreen
          onMoveToLogin={() => moveToScreen(SCREEN.LOGIN)}
        />
      );

    case SCREEN.LOGIN:
      return (
        <LoginScreen
          onLogin={onLogin}
          onMoveToRegister={() => moveToScreen(SCREEN.REGISTER)}
          errorMessage=""
        />
      );

    default:
      return <p>指定された画面がありません。</p>;
  }
}

export default ScreenManager;
import ScreenManager from "./ScreenManager.jsx";

function App() {
  const handleLogin = (userId, password) => {
    console.log("ログイン:", userId, password);

    // 後からGameClient.login()を呼び出す
  };

  return <ScreenManager onLogin={handleLogin} />;
}

export default App;
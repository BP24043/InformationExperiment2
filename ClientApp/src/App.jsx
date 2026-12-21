import ScreenManager from "./ScreenManager.jsx";
import GameClient from "./GameClient.js";
import ServerConnection from "./connection/ServerConnection.js";

const gameClient = new GameClient(new ServerConnection());

function App() {
  const handleLogin = async (userId, password) => {
    try {
      return await gameClient.login(userId, password);
    } catch (error) {
      console.error("ログイン失敗:", error);
      return { ok: false, error: error.message };
    }
  };

  return <ScreenManager gameClient={gameClient}
                        onLogin={handleLogin} />;
}

export default App;

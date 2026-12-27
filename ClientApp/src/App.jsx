import ScreenManager from "./ScreenManager.jsx";
import GameClient from "./GameClient.js";
import ServerConnection from "./connection/ServerConnection.js";

const clientManagementConnection = new ServerConnection(
  import.meta.env.VITE_CLIENT_MANAGEMENT_WS_URL
    || "ws://localhost:8001"
);

const applicationUrl = import.meta.env.VITE_APPLICATION_WS_URL;
const applicationConnection =
  applicationUrl ? new ServerConnection(applicationUrl) : null;

const gameClient = new GameClient(
  clientManagementConnection,
  applicationConnection
);

function App() {
  const handleLogin = async (userId, password) => {
    try {
      return await gameClient.login(userId, password);
    } catch (error) {
      console.error("ログイン失敗:", error);
      return { ok: false, error: error.message };
    }
  };

  const handleRegister = async (userId, password) => {
    try {
      return await gameClient.register(userId, password);
    } catch (error) {
      console.error("アカウント作成失敗:", error);
      return { ok: false, error: error.message };
    }
  };

  return (
    <ScreenManager
      gameClient={gameClient}
      onLogin={handleLogin}
      onRegister={handleRegister}
      onLogout={() => gameClient.logout()}
    />
  );
}

export default App;

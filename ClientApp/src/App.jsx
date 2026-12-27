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
  return <ScreenManager gameClient={gameClient} />;
}

export default App;

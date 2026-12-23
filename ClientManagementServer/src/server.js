import "dotenv/config";
import { WebSocketServer } from "ws";
import { AccountDBAccessor } from "./AccountDBAccessor.js";
import { AuthManager } from "./Auth/AuthManager.js";
import { TokenManager } from "./Auth/TokenManager.js";
import { ClientManager } from "./Connection/ClientManager.js";
import { SessionController } from "./Connection/SessionController.js";

const port = Number(process.env.PORT) || 8001;
const accountDBAccessor = new AccountDBAccessor();
const tokenManager = new TokenManager();
const authManager = new AuthManager(accountDBAccessor, tokenManager);
const clientManager = new ClientManager();
const wss = new WebSocketServer({ port });

wss.on("connection", (ws) => {
  clientManager.add(ws);
  const session = new SessionController(
    ws,
    authManager,
    tokenManager,
    clientManager
  );

  ws.on("message", (raw) => {
    void session.handleMessage(raw);
  });

  ws.on("close", () => {
    session.onDisconnect();
  });
});

wss.on("listening", () => {
  console.log(`Client management server listening on ws://localhost:${port}`);
});

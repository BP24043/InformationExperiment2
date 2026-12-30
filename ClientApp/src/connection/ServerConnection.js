import { MessageType as T } from "../../../SharedMessage/MessageType.js";

class ServerConnection {
  constructor(url = import.meta.env?.VITE_WS_URL || "ws://localhost:8001") {
    this.url = url;
    this.socket = null;  //現在のWebSocketURL
    this.pending = null;  //現在待っている返事
    this.connectionPromise = null;  //接続完了待ち
    this.connectionReject = null;  //接続失敗時の処理
    this.onDisconnect = null;  //切断時に呼ばれる
    this.onNotification = null; //サーバーから突然届いた通知を処理する
  }

  connect() {
    if (this.socket?.readyState === WebSocket.OPEN) {
      return Promise.resolve();
    }

    //  接続中の場合
    if (this.connectionPromise) {
      return this.connectionPromise;
    }

    this.connectionPromise = new Promise((resolve, reject) => {
      let socket;
      this.connectionReject = reject;

      try {
        socket = new WebSocket(this.url);
        this.socket = socket;
      } catch {
        reject(new Error("サーバーへの接続を開始できませんでした"));
        this.connectionPromise = null;
        return;
      }

      //接続成功時に呼ばれる
      socket.addEventListener("open", () => {
        if (this.socket === socket) {
          this.connectionPromise = null;
          this.connectionReject = null;
          resolve();
        }
      });

      //サーバーからメッセージを受信したときに呼ばれる
      socket.addEventListener("message", (event) => {
        if (this.socket !== socket) return;

        let message;
        try {
          message = JSON.parse(event.data);
        } catch {
          this.close("サーバーから不正なメッセージを受信しました");
          return;
        }

        if (typeof message?.type !== "string" || !message.type.trim()) {
          this.close("サーバーから不正なメッセージを受信しました");
          return;
        }

        if (this.pending && message.type === T.ERROR) {
          this.finish(new Error(message.data?.message || "サーバー処理に失敗しました"));
          return;
        }

        if (message.data == null) {
          this.close("サーバーから不正なメッセージを受信しました");
          return;
        }

        // 要求と同じ種類の応答だけが待機中のPromiseを完了させる。
        if (message.type === this.pending?.type) {
          this.finish(null, message.data);
          return;
        }

        this.onNotification?.(message.type, message.data);
      });

      //接続エラー時に呼ばれる
      socket.addEventListener("error", () => {
        if (this.socket === socket) {
          this.close("サーバーへの接続に失敗しました");
        }
      });

      //切断時に呼ばれる
      socket.addEventListener("close", () => {
        if (this.socket !== socket) return;

        this.socket = null;
        this.connectionPromise = null;
        this.connectionReject?.(new Error("サーバーとの接続が切断されました"));
        this.connectionReject = null;
        this.finish(new Error("サーバーとの接続が切断されました"));
        this.onDisconnect?.("サーバーとの接続が切断されました");
      });
    });

    return this.connectionPromise;
  }

  //  サーバーにメッセージを送信し、応答を待つ
  async send(type, data = {}, { requireOpen = false } = {}) {
    if (this.pending) {
      throw new Error("通信中です。しばらくお待ちください");
    }

    // 認証済みの接続が切れた場合、未認証の新しい接続に要求を送らない。
    if (requireOpen) {
      if (this.socket?.readyState !== WebSocket.OPEN) {
        throw new Error("サーバーとの接続が切断されました");
      }
    } else {
      await this.connect();
    }

    const body = JSON.stringify({ type, data });
    return new Promise((resolve, reject) => {
      
      //  １５秒以上応答がない場合はタイムアウト
      const timer = setTimeout(() => {
        this.close("通信がタイムアウトしました");
      }, 15000);

      this.pending = { type, resolve, reject, timer };

      try {
        this.socket.send(body);
      } catch {
        this.close("サーバーへの送信に失敗しました");
      }
    });
  }

  finish(error, data) {
    const pending = this.pending;
    if (!pending) return;

    clearTimeout(pending.timer);
    this.pending = null;

    if (error) pending.reject(error);
    else pending.resolve(data);
  }

  //WebSocket接続をとじ、現在のリクエストを失敗させる
  close(message = "サーバーとの接続が切断されました") {
    const socket = this.socket;
    this.socket = null;
    this.connectionPromise = null;
    this.connectionReject?.(new Error(message));
    this.connectionReject = null;
    this.finish(new Error(message));

    if (socket) {
      socket.close();
    }

    this.onDisconnect?.(message);
  }
}

export default ServerConnection;

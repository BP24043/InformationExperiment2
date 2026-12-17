import { TrainingManager } from "../training/src/TrainingManager.js";

//接続1つにつき1つ作る。
export class SessionController {
    constructor(ws, userId, db) {
        this.ws = ws;
        this.trainingManager = new TrainingManager(userId, db);
        this.queue = Promise.resolve(); // 受信順に処理するための待ち行列
    }
    //メッセージの受け取り

    //返すメッセージの処理

    //処理して結果を返す

    //メッセージのtypeを見て育成の処理の振り分け　switch-case使う？

    //接続の削除
}
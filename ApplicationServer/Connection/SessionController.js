import { TrainingManager } from "../training/src/TrainingManager.js";

//接続1つにつき1つ作る。
export class SessionController {
    constructor(ws, userId, db) {
        this.ws = ws;
        this.trainingManager = new TrainingManager(userId, db);
        this.queue = Promise.resolve(); // 受信順に処理するための待ち行列
    }
}
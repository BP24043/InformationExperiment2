import { MessageType as T } from "../../SharedMessage/MessageType.js";
import { TrainingManager } from "../Training/src/TrainingManager.js";

//接続1つにつき1つ作る。
/*
[対戦について]
 対戦（BattleManager）の部分は、担当者と仕様が決まっていない仮置きなので、
 すべてコメントにしてある。育成の動作には影響しない。
 対戦を足すときは、「// [対戦]」の印がある場所のコメントを外すか、自分で修正してください。
*/
/*
[対戦] 対戦のメッセージの一覧。これ以外は育成として扱う。判別用。
        MessageType に対戦用の名前が追加されたら、コメントを外す。
 const BATTLE_TYPES = new Set([
     T.REQUEST_RANDOM_MATCH,
     T.CANCEL_MATCH,
     T.BATTLE_START,
     T.USE_SKILL,
     T.SEND_REACTION,
 ]);
*/
export class SessionController {
    //接続されたときに1回だけ呼ばれる（new SessionController(...) の中身）
    /*
    [対戦] 第4引数に battleManager を足す。
          BattleManager は全体で1つだけ作って、全接続で共有する。
          (対戦は2人で1試合なので、接続ごとに作ると相手とつながらないため）
     */
    constructor(ws, userId, db/*,battleManager*/) {
        this.ws = ws;//接続の送受信に使う
        this.userId = userId;
        //育成は1人用なので、接続ごとに1つ作る(dbはDBからデータを持ってくる)
        this.trainingManager = new TrainingManager(userId, db);
        /*[対戦]
        this.battleManager = battleManager;
         全接続が同じ1つの BattleManager を指すので、相手の接続にも届けられる。
         */
        this.queue = Promise.resolve(); // 受信順に処理するための待ち行列
    }
    /*メッセージの受け取り
     DBの待ち時間のあいだに次のメッセージが来ても、前の処理が終わってから実行する
     （順番が入れ替わると、育成の進行がずれてしまうため）
     */
    handleMessage(raw) {
        this.queue = this.queue.then(() => this.process(raw));
        return this.queue;
    }

    /*
    処理して結果を返す
    raw は、クライアントから届いた文字列（JSON）
     */
    async process(raw) {
        try {
            // 文字列を { type, data } に直す。data がなければ空のオブジェクトにする
            const { type, data = {} } = JSON.parse(raw);
            /*
            [対戦] 対戦のときは BattleManager が自分で相手にも送ることがある。
                   その場合は結果が undefined になるので、二重に送らないようにする。
                    const result = await this.dispatch(type, data);
                    if (result !== undefined) this.sendMessage(type, result);
            */
            this.sendMessage(type, await this.handleTraining(type, data));
        } catch (error) {
            console.error(error);
            // DBなどの内部エラーは、詳しい内容をクライアントに返さない
            const message = error.code || error instanceof SyntaxError
                ? "処理に失敗しました"
                : error.message;
            this.sendMessage(T.ERROR, { message });
        }
    }

    /*
    メッセージのtypeを見て育成の処理の振り分け　
    [対戦] 育成と対戦を振り分ける。コメントを外す感じなら、
            process の中の handleTraining の呼び出しを dispatch に変えてください。
     async dispatch(type, data) {
         if (BATTLE_TYPES.has(type)) return this.handleBattle(type, data);
         return this.handleTraining(type, data);
     }
     */

    /*
    育成：Typeを見てTrainingManagerに指示する
    返した値は、クライアントへの返信になる
     */
    async handleTraining(type, data) {
        const training = this.trainingManager;
        switch (type) {
            case T.GET_PROFESSOR_INFO:
                return { list: await training.getProfessorInfo() };
            case T.GET_SKILL_LIST:
                return { list: await training.getSkillList() };
            case T.START_TRAINING:
                return training.startTraining(data.typeId, data.skillIds);
            case T.START_EVENT:
                return training.startEvent();
            case T.SELECT_CHOICE:
                return training.applyChoice(data.index);
            case T.START_QUIZ:
                return training.startQuiz();
            case T.ANSWER_QUIZ:
                return training.answerQuiz(data.index);
            case T.ALLOCATE:
                return training.allocate(data.allocation);
            case T.TRAINING_FINISH:
                return training.finish(data.name);
            case T.QUIT_TRAINING:
                return training.quitTraining();
            default:
                throw new Error("不明なメッセージです");
        }
    }
    /*
    [対戦] 対戦のメッセージは BattleManager に任せる。
            第1引数の this は「どの接続からのメッセージか」を伝えるためのもの。
            マッチング待ちなどの中身は、対戦担当が決める。
     async handleBattle(type, data) {
         return this.battleManager.handleMessage(this, type, data);
     }
     */

    /*
     クライアントにメッセージを送る
     すでに切れた接続に送るとエラーになるので、つながっているときだけ送る
     （対戦のとき、BattleManager が相手のこのメソッドを呼ぶ想定）
     */
    sendMessage(type, data) {
        if (this.ws.readyState === this.ws.OPEN) {
            this.ws.send(JSON.stringify({ type, data }));
        }
    }

    /*
     切断されたとき
     育成の途中データは保存しない（設計書の「途中切断」と同じ扱い）
     */
    onDisconnect() {
        this.trainingManager.quitTraining();
        /*
        [対戦] 対戦中なら、相手に切断を伝える処理を呼ぶ
         this.battleManager.onDisconnect(this);
         */
    }
}
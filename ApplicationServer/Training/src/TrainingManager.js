import {WeekType} from "./WeekType.js";
import {StatusType} from "./StatusType.js"
import {Professor} from "./Professor.js"

/*
 育成の進行役。接続（ユーザ）1人につき1つ作る（SessionController が作る）

 1週の流れ
   SMALL_EVENT: startEvent → applyChoice → （ポイントがあれば）allocate → 次の週
   BIG_EVENT  : startQuiz  → answerQuiz  → （正解ならポイントを）allocate → 次の週
                            ※不正解はポイントが自動で振られて、すぐ次の週へ
 全週が終わったら finish(name) で名前を付けて保存する
 */
const TOTAL_WEEKS = 14;  //育成の週数
const BIG_EVENT_WEEKS = [7, 14];　　//クイズの週
const SKILL_COUNT = 3;　　//選ぶ技の数

class TrainingManager {
    constructor(userId, DBAccesor) {
        this.userId = userId;
        this.DBAccesor = DBAccesor;
        this.totalWeeks = TOTAL_WEEKS;
        this.reset();
    }
    /*
     育成中のデータを全部、最初の状態に戻す
     （new したとき、保存したあと、中断・切断のときに使う）
     */
    reset() {
        this.currentWeek = 1;
        this.currentWeekType = WeekType.SMALL_EVENT;
        this.points = 0;        // まだ割り振っていないポイント
        this.professor = null;  // null の間は「育成していない」
        this.currentEvent = null;
        this.currentQuiz = null;
        this.isFinished = false; // 全週が終わったか（保存待ちの状態）
    }

    //準備：一覧の取得

    getProfessorInfo(){
        return this.DBAccesor.finfProfessorInfo();
    }

    getSkillList(){
        return this.DBAccesor.findSkillList();
    }

    //育成開始
    /*
     typeId: 選んだ教授の種類、skillIds: 選んだ技のID（3つ・重複なし）
     クライアントの値は信用せず、DBにあるものか確かめてから使う
     */
    async startTraining(tyoeId, skillIds){
        if (this.professor != null){
            throw new Error("既に育成中です");
        }
        //配列で３つで重複がない（Setは重複を消すので数が減ったら重複があるということ）
        if(!Array.isArray(skillIds) || skillIds.length !== SKILL_COUNT || new Set(skillIds).size !== SKILL_COUNT){
            throw new Error("技は重複内で3つ選んでください");
        }

        const info =(await  this.getProfessorInfo()).find((i) => i.typeId === typeId);
        const allSkills = await this.getSkillList();
        const skills = skillIds.map((id) => allSkills.find((s) => s.skillId === id));
        if(!info || skills.includes(undefined)){
            throw  new Error("教授か技の指定が不正です");
        }
        //教授を作って、初期能力値と技をセットする（0から足していく）
        const professor = new Professor();
        professor.type = info.typeName;
        for (const [type,value] of Object.entries(info.initialStatus)){
            professor.addStatus(type, value);
        }
        skills.forEach((skill => professor.setSkill(skill)));

        //最後に代入する（途中で失敗したときに中途半端な状態だと困るから）
        this.professor = professor;
        this.currentWeek = 1;
        this.currentWeekType = this.getCurrentWeekType();
        return this.getState();
    }

    //週ごとの管理

    //現在の週が、イベント・クイズ・終了のどれかを判定
    getCurrentWeekType(){
        if(this.currentWeek > this.totalWeeks){
            return WeekType.FINISHED;
        }
        if(BIG_EVENT_WEEKS.includes(this.currentWeek)){
            return WeekType.BIG_EVENT;
        }
        return WeekType.SMALL_EVENT;
    }

    //次の週へ進む
    nextWeek(){
        this.currentEvent = null;
        this.currentQuiz = null;
        this.currentWeek++;
        this.currentWeekType = this.getCurrentWeekType();

        if(this.currentWeekType === WeekType.FINISHED){
            this.finishTraining();
        }
        return this.getState();
    }

    /*
     クライアントに返す今の状態
     （week は 14 を超えないようにする）
     */
    getState(){
        return{
            week: Math.min(this.currentWeek, this.totalWeeks),
            WeekType: this.currentWeekType,
            points: this.points,
            professor: this.professor,
        };
    }
    /*
     ポイントが残っていれば割り振り待ち（今の週のまま）、
     残っていなければ次の週へ進む
     */
    proceed() {
        return this.points > 0 ? this.getState() : this.nextWeek();
    }

    //小イベント（SMALL_EVENT）
    //イベントをDBから１つ取り出して開始
    async startEvent(){
        this.checkTraining();
        this.checkNoPoints();
        if(this.currentWeekType !== WeekType.SMALL_EVENT){
            throw new Error("今週はイベントの週ではありません");
        }
        if(this.currentEvent !== null){
            throw new Error("既にイベント中です");
        }
        this.currentEvent = await this.DBAccesor.findRandomEvent();
        return this.currentEvent.toView();//名前と選択肢だけ
    }

    //イベントの選択肢を選ぶ
    applyChoice(index){
        this.checkTraining();
        if(this.currentEvent === null){
            throw new Error("イベントが始まっていません");
        }
        const choice = Number.isInteger(index) ? this.currentEvent.choices[index] : undefined;
        if(!choice){
            throw new Error("選択肢が不正です");
        }
        const result = choice.result;
        this.currentEvent = null;//二重で選べないように
        this.professor.addStatus(result.statusType, result.statusUp);
        this.addPoints(result.gainedPoints);
        return {
            comment: result.comment,
            statusType: result.statusType,
            statusUp: result.statusUp,
            gainedPoints: result.gainedPoints,
            ...this.proceed(),
        };
    }

    //大イベント（BIG_EVENT）
    //今の週のクイズをDBから取り出して開始
    async startQuiz(){
        this.checkTraining();
        this.checkNoPoints();
        if(this.currentWeekType !== WeekType.BIG_EVENT){
            throw new Error("今週はクイズの週ではありません");
        }
        if(this.currentQuiz !== null){
            throw new Error("既にクイズ中です");
        }
        this.currentQuiz = await this.DBAccesor.findQuiz(this.currentWeek);
        return this.currentQuiz.toView();//正解番号は含めない
    }

    /*
     クイズに回答
     正解：ポイントを自分で割り振る / 不正解：同じポイントが自動で振られて次の週へ
     */
    answerQuiz(index){
        this.checkTraining();
        if(this.currentQuiz === null){
            throw new Error("クイズが始まっていません");
        }
        //番号が不正の場合ここで例外になる
        const result = this.currentQuiz.judge(index);
        this.currentQuiz = null;
        if(result.correct){
            this.addPoints(result.gainedPoints);
            return {
                correct: true,
                ...this.proceed(),
            };
        }
        const allocation = this.allocateRandom(result.gainedPoints);
        return{
            correct: false,
            allocation,
            ...this.nextWeek(),
        };
    }

    //ポイント管理
    addPoints(points){
        this.points += points;
    }

    getPoints(){
        return this.points;
    }

    /*
     ポイントを割り振る。例：{ HP: 3, ATTACK: 2 }
     合計が、持っているポイントとちょうど同じでなければならない
     */
    allocate(allocation){
        this.checkTraining();
        if(this.points <= 0){
            throw new Error("割り振るポイントがありません");
        }
        if(!this.validateAllocation(allocation)){
            throw new Error(`合計が丁度${this.points}になるように振って下さい`);
        }
        for (const[type, value] of Object.entries(allocation)){
            this.professor.addStatus(tyoe, value);
        }
        this.points = 0;
        return this.nextWeek();
    }

    //割り振りの確認：能力値の名前が正しい、０以上の整数、合計が持ちポイントと同じ
    validateAllocation(allocation){
        const entries = Object.entries(allocation ?? {});
        const types = Object.values(StatusType);
        return entries.every(([types, value]) => types.includes(type) && Number.isInteger(value) && value >= 0)
            && entries.reduce((sum, [, value]) => sum + value, 0) === this.points;
    }

    //ランダムに１ずつ、n回能力値を上げる（クイズ不正解の場合）
    allocateRandom(n){
        const types = Object.values(StatusType);
        const allocation ={};
        for (let i = 0; i < n; i++){
            const type = types[Math.floor(Math.random() * types.length)];
            allocation[type] = (allocation[type] ?? 0) + 1;
            this.professor.addStatus(type, 1);
        }
        return allocation;
    }

    //育成終了
    /*
    全集が終わった印をつける（nextWeekからよばれる）
    　DBへの保存は名前を受け取ってからfinishで行う
     */
    finishTraining(){
        this.isFinished = true;
        this.currentWeekType = WeekType.FINISHED;
        this.currentEvent = null;
        this.currentQuiz = null;
        return {
            points: this.points,
            professor: this.professor,
        };
    }

    //名前を付けてDBに保存する。失敗したときは状態を残すので、もう一度送る
    async finish(name){
        if(this.professor === null || !this.isFinished){
            throw new Error("育成がまだ終わっていません");
        }
        const trimmed = String(name ?? "").trim();
        if(trimmed === "" || trimmed.length > 20){
            throw new Error("教授名は1~20文字で入力してください");
        }
        this.professor.setName(trimmed);
        const professorId = await this.DBAccesor.insertProfessor(this.userId,this.professor);
        this.reset();//保存できたので育成データの片付け
        return {
            professorId
        };
    }

    //中断、切断：育成中のデータを捨てる（保存しない）
    quitTraining(){
        this.reset();
        return{};
    }

    //順番違いのチェック

    //育成中か（開始前、全集終了後は操作できない）
    checkTraining(){
        if(this.professor === null || this.isFinished){
            throw new Error("今はその操作はできません");
        }
    }

    //割り振っていないポイントがあれば、先に割り振らせる
    checkNoPoints(){
        if (this.points > 0){
            throw new Error("先にポイントを割り振ってください");
        }
    }
}
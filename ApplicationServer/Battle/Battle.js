import BattleStatus from "./BattleStatus.js";
import TurnResult from "./TurnResult.js";
import BattleResult from "../Ranking/BattleResult.js";
import EndReason from "../Ranking/EndReason";

// 1試合分の対戦を管理するクラス
class Battle {
	static MAX_TURN = 10;

	// 対戦情報を初期化する
	constructor(battleId) {
		this.battleId = battleId;
		this.turn = 1;
		this.state = BattleStatus.WAITING_JOIN;
		this.turnResult = null;
		this.battleResult = null;
		this.fighters = [];

        // 各プレイヤーの選択した行動・リアクション
        this.actions = new Map();
        this.reactions = new Map();
	}

    // ファイターを追加する
    addFighter(fighter) {
        if (this.fighters.length >= 2) {
            return false;
        }

        if (this.fighters.some(
            (existing) => existing.userId === fighter.userId
        )) {
            return false;
        }

        this.fighters.push(fighter);
        return true;
    }

	// ユーザが選択した技を設定する
	setAction(userId, skillId) {
        const fighter = this.fighters.find(
            (fighter) => fighter.userId === userId
        );

        if (!fighter || fighter.isDown() || this.isFinished()) {
            return false;
        }

        // 1ターンに同じプレイヤーが複数回行動を選ぶことを防ぐ
        if (this.actions.has(userId)) {
            return false;
        }

        // 所持しているスキルか確認
        const skill = fighter.skills.find(
            (skill) => skill.skillId === skillId
        );

        if (!skill) {
            return false;
        }

        // 使用回数が残っているか確認
        if (!fighter.canUse(skillId)) {
            return false;
        }

        this.actions.set(userId, skillId);
        return true;
	}

    // 時間切れになったプレイヤーのスキルを自動選択する
    setAutoAction(userId) {
        // すでに行動を選択していたら何もしない
        if (this.actions.has(userId)) {
            return false;
        }

        const fighter = this.fighters.find(
            (fighter) => fighter.userId === userId
        );

        if (!fighter || fighter.isDown() || this.isFinished()) {
            return false;
        }

        // 使用回数が残っているスキルを取得
        const availableSkills = fighter.skills.filter(
            (skill) => fighter.canUse(skill.skillId)
        );

        // 使用できるスキルがない場合
        if (availableSkills.length === 0) {
            return false;
        }

        // 使用できるスキルからランダムに選択
        const randomIndex = Math.floor(
            Math.random() * availableSkills.length
        );

        const selectedSkill = availableSkills[randomIndex];

        // 選択したスキルを保存
        this.actions.set(userId, selectedSkill.skillId);

        return true;
    }

	// ユーザのリアクションを設定する
	setReaction(userId, type) {
        const fighter = this.fighters.find(
            (fighter) => fighter.userId === userId
        );

        if (!fighter || this.isFinished()) {
            return;
        }

        this.reactions.set(userId, type);
	}

	// 両ユーザの行動選択が完了したか判定する
	isReady() {
        if (this.fighters.length !== 2) {
            return false;
        }

        return this.fighters.every(
            (fighter) => this.actions.has(fighter.userId)
        );
    }

	// 1ターン分の対戦処理を実行する
	resolveTurn() {
        if (!this.isReady() || this.isFinished()) {
            return null;
        }

        const order = this.decideOrder();
        const logs = [];

        // 行動順にスキルを実行する
        for (const user of order) {
            if (user.isDown()) {
                continue;
            }

            const skillId = this.actions.get(user.userId);
            const target = this.fighters.find(
                (fighter) => fighter.userId !== user.userId
            );

            if (!target || target.isDown()) {
                continue;
            }

            const skill = user.skills.find(
                (skill) => skill.skillId === skillId
            );

            if (!skill) {
                continue;
            }

            this.userSkill(user, target, skill);

            logs.push(
                `${user.userId}が${skill.skillName}を使用した`
            );
        }

        // ターン終了時のHPを記録する
        const hp = new Map();

        for (const fighter of this.fighters) {
            hp.set(fighter.userId, fighter.hp);
        }

        // ターン結果を作成する
        this.turnResult = new TurnResult(this.turn);
        this.turnResult.order = order.map(
            (fighter) => fighter.userId
        );
        this.turnResult.log = logs;
        this.turnResult.hp = hp;

        // 行動・リアクションをリセット
        this.actions.clear();
        this.reactions.clear();

        // 対戦終了判定
        if (this.fighters.some((fighter) => fighter.isDown())) {
            this.battleResult = this.judge();
            this.state = BattleStatus.FINISHING;
            return this.turnResult;
        }

        // 最大ターン数に到達したか確認
        if (this.turn >= Battle.MAX_TURN) {
            this.battleResult = this.judge(EndReason.TURN_LIMIT);
            this.state = BattleStatus.FINISHING;
            return this.turnResult;
        }

        this.turn++;

        return this.turnResult;
    }

	// キャラクターの行動順序を決定する
	decideOrder() {
        // ひとまず素早さの高い順にする
        // Professorの情報をどこから取得するかに合わせて後で調整する
        return [...this.fighters].sort(
            (a, b) => (b.speed ?? 0) - (a.speed ?? 0)
        );
	}

	// 選択された技を使用する
	userSkill(user, target, skill) {
        if (!user || !target || !skill) {
            return;
        }

        const skillId = skill.skillId;

        if (!user.canUse(skillId)) {
            return;
        }

        // スキルの使用回数を減らす
        const remainingUses = user.remainingUses.get(skillId);
        user.remainingUses.set(skillId, remainingUses - 1);

        // スキル固有の効果を実行
        skill.executeEffect(target);
	}

	// 対戦の終了条件を満たしているか判定する
	isFinished() {
        return this.state === BattleStatus.FINISHING;
	}

	// 対戦の勝敗と終了理由を決定する
	judge() {
        const [fighter1, fighter2] = this.fighters;

        if (!fighter1 || !fighter2) {
            return null;
        }

        let winnerId = null;
        let loserId = null;
        let draw = false;

        if (reason === EndReason.TURN_LIMIT) {
            if (fighter1.hp > fighter2.hp) {
                winnerId = fighter1.userId;
                loserId = fighter2.userId;
            } else if (fighter2.hp > fighter1.hp) {
                winnerId = fighter2.userId;
                loserId = fighter1.userId;
            } else {
                draw = true;
            }
        } else {
            if (fighter1.isDown() && fighter2.isDown()) {
                draw = true;
            } else if (fighter1.isDown()) {
                winnerId = fighter2.userId;
                loserId = fighter1.userId;
            } else if (fighter2.isDown()) {
                winnerId = fighter1.userId;
                loserId = fighter2.userId;
            }
        }

        const remainingHp = new Map([
            [fighter1.userId, fighter1.hp],
            [fighter2.userId, fighter2.hp]
        ]);

        return new BattleResult(
            winnerId,
            loserId,
            draw,
            reason,
            remainingHp
        );
    }

	// ユーザの降参処理を行う
	forfeit(userId) {
        const forfeitingFighter = this.fighters.find(
            (fighter) => fighter.userId === userId
        );

        if (!forfeitingFighter || this.isFinished()) {
            return null;
        }

        const opponent = this.fighters.find(
            (fighter) => fighter.userId !== userId
        );

        if (!opponent) {
            return null;
        }

        const remainingHp = new Map();

        for (const fighter of this.fighters) {
            remainingHp.set(fighter.userId, fighter.hp);
        }

        this.battleResult = new BattleResult(
            opponent.userId,
            forfeitingFighter.userId,
            false,
            EndReason.FORFEIT,
            remainingHp
        );

        this.state = BattleStatus.FINISHING;

        return this.battleResult;
    }

	// 対戦開始に必要な情報を設定する
	createBattle() {
        if (this.fighters.length !== 2) {
            return false;
        }

        this.turn = 1;
        this.actions.clear();
        this.reactions.clear();

        this.turnResult = null;
        this.battleResult = null;

        this.state = BattleStatus.IN_PROGRESS;

        return true;
    }
}

export default Battle;
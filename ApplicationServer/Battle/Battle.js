const BattleStatus = require("./BattleStatus");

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
	}

	// ユーザが選択した技を設定する
	setAction(userId, skillId) {
		// TODO: 選択された技の設定
	}

	// ユーザのリアクションを設定する
	setReaction(userId, type) {
		// TODO: リアクションの設定
	}

	// 両ユーザの行動選択が完了したか判定する
	isReady() {
		// TODO: 行動選択の完了判定
	}

	// 1ターン分の対戦処理を実行する
	resolveTurn() {
		// TODO: ターン処理
	}

	// キャラクターの行動順序を決定する
	decideOrder() {
		// TODO: 行動順序の決定
	}

	// 選択された技を使用する
	userSkill(user, target, skill) {
		// TODO: 技の効果を適用
	}

	// 対戦の終了条件を満たしているか判定する
	isFinished() {
		// TODO: 対戦終了判定
	}

	// 対戦の勝敗と終了理由を決定する
	judge() {
		// TODO: 勝敗判定とBattleResultの生成
	}

	// ユーザの降参処理を行う
	forfeit(userId) {
		// TODO: 降参処理
	}

	// 対戦開始に必要な情報を設定する
	createBattle() {
		// TODO: 対戦開始処理
	}
}

module.exports = Battle;
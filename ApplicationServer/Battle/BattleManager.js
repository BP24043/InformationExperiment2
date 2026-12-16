// 複数の対戦を管理するクラス
class BattleManager {
	// 対戦管理情報を初期化する
	constructor() {
		this.battles = new Map();
	}

	// ユーザを指定された対戦に参加させる
	joinBattle(matchId, userId) {
		// TODO: 対戦参加処理
	}

	// ユーザが選択した技を受け取る
	receiveAction(userId, skillId) {
		// TODO: 行動選択の受付
	}

	// ユーザのリアクションを受け取る
	receiveReaction(userId, type) {
		// TODO: リアクションの受付
	}

	// ユーザの通信切断に対応する
	handleDisconnect(userId) {
		// TODO: 通信切断処理
	}

	// 指定されたユーザの対戦終了処理を行う
	finishBattle(userId) {
		// TODO: 対戦終了処理
	}

	// 対戦結果を戦績に反映するための処理を行う
	resultReflection() {
		// TODO: 対戦結果の反映処理
	}

	// ターン結果を通知するメッセージを生成する
	createTurnMessage(battle) {
		// TODO: ターン結果メッセージの生成
	}

	// 対戦結果を通知するメッセージを生成する
	createResultMessage(battle) {
		// TODO: 対戦結果メッセージの生成
	}

	// 行動選択に関するメッセージを生成する
	createActionMessage(battle) {
		// TODO: 行動選択メッセージの生成
	}
}

module.exports = BattleManager;
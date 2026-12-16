// 1ターン分の対戦結果を保持するクラス
class TurnResult {
	// ターン結果を初期化する
	constructor(turn) {
		this.turn = turn;
		this.order = [];  //行動順序
		this.log = [];
		this.hp = new Map();
	}
}

module.exports = TurnResult;
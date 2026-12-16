// 状態異常の情報を管理するクラス
class Ailment {
	// 状態異常の情報を初期化する
	constructor(type, multiplier, remainingTurns) {
		this.type = type;
		this.multiplier = multiplier;
		this.remainingTurns = remainingTurns;
	}
}

module.exports = Ailment;
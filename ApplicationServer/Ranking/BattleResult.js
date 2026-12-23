// 対戦の最終結果を保持するクラス
class BattleResult {
	// 対戦結果を初期化する
	constructor(winnerId, loserId, draw, reason, remainingHp) {
		this.winnerId = winnerId ?? null;
		this.loserId = loserId ?? null;
		this.draw = draw;
		this.reason = reason;
		this.remainingHp = remainingHp;
	}
}

export default BattleResult;
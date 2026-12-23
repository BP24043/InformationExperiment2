// 状態異常の情報を管理するクラス
class Ailment {
	// 状態異常の情報を初期化する
	constructor(type, multiplier, remainingTurns, fixedDamage, effectType) {
		this.type = type;
		this.multiplier = multiplier;
		this.remainingTurns = remainingTurns;
        this.fixedDamage = fixedDamage;
        this.effectType = effectType;
	}

    isActive() {
        return this.remainingTurns > 0;
    }

    advanceTurn() {
        if (this.remainingTurns > 0) this.remainingTurns--;
    }
}

export default Ailment;
import Ailment from "./Ailment";

// 対戦中のキャラクター情報を管理するクラス
class Fighter {
	// 対戦開始時のキャラクター情報を初期化する
	constructor(userId, maxHp, professorPhoto) {
		this.userId = userId;
		this.hp = maxHp;
		this.maxHp = maxHp;
		this.remainingUses = new Map();
		this.ailment = null;
		this.professorPhoto = professorPhoto;
	}

	// ダメージを受けてHPを減少させる
	takeDamage(n) {
		// TODO: ダメージ処理
        this.hp = Math.max(0, this.hp - n);
	}

	// HPを回復させる
	heal(n) {
		// TODO: 回復処理
        this.hp = Math.min(this.maxHp, this.hp + n);
	}

	// 戦闘不能になっているか判定する
	isDown() {
		// TODO: 戦闘不能判定
        return this.hp <= 0;
	}

	// 最大HPに対する現在HPの割合を取得する
	getHpRate() {
		// TODO: HP割合の計算
        return this.hp / this.maxHp;
	}

	// 指定された技が使用可能か判定する
	canUse(skillId) {
		// TODO: 技の使用可否判定
        return (this.remainingUses.get(skillId) ?? 0) > 0;
	}

    // 状態異常を付与する
    setAilment(ailment) {
        this.ailment = ailment;
    }

    // 状態異常を解除する
    clearAilment() {
        this.ailment = null;
    }

    // 状態異常中か判定する
    hasAilment() {
        return this.ailment !== null && this.ailment.isActive;
    }


}

export default Fighter;
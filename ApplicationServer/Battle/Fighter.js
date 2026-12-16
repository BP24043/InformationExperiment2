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
	}

	// HPを回復させる
	heal(n) {
		// TODO: 回復処理
	}

	// 戦闘不能になっているか判定する
	isDown() {
		// TODO: 戦闘不能判定
	}

	// 最大HPに対する現在HPの割合を取得する
	getHpRate() {
		// TODO: HP割合の計算
	}

	// 指定された技が使用可能か判定する
	canUse(skill) {
		// TODO: 技の使用可否判定
	}
}

module.exports = Fighter;
// ユーザごとの戦績を管理するクラス
class BattleRecord {
	// ユーザの戦績情報を初期化する
	constructor(
		userId,
		wins = 0,
		losses = 0,
		draws = 0,
		currentStreak = 0,
		maxStreak = 0,
		rate = 1500,
		title = ""
	) {
		this.userId = userId;
		this.wins = wins;
		this.losses = losses;
		this.draws = draws;
		this.currentStreak = currentStreak;
		this.maxStreak = maxStreak;
		this.rate = rate;
		this.title = title;
	}

	// ユーザの勝率を取得する
	getWinRate() {
		// TODO: 勝率の計算
	}

	// 対戦結果に基づいて戦績を更新する
	updateRecord(result) {
		// TODO: 勝敗数・連勝数の更新
	}

	// ユーザのレートを更新する
	updateRate() {
		// TODO: レートの計算
	}

	// 戦績に応じて称号を更新する
	updateTitle() {
		// TODO: 称号の更新
	}
}

module.exports = BattleRecord;
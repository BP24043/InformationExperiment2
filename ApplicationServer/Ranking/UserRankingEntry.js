// ランキングに掲載するユーザ1人分の情報を保持するクラス
class UserRankingEntry {
	// ユーザのランキング情報を初期化する
	constructor(rank, userName, record) {
		this.rank = rank;
		this.userName = userName;
		this.record = record;
	}
}

module.exports = UserRankingEntry;
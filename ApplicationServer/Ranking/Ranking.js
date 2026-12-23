import RankingType from "./RankingType";
// ランキング情報を管理するクラス
class Ranking {
	// ランキングの情報を初期化する
	constructor(rankingType) {
		this.rankingType = rankingType;
		this.entries = [];
	}

	// 指定された種類のランキングを生成する
	generateRanking() {
        // ランキングの種類に応じて並び替える
        switch (this.rankingType) {

            // 勝率ランキング
            case RankingType.WIN_RATE:
                this.entries = [...records].sort(
                    (a, b) => b.getWinRate() - a.getWinRate()
                );
                break;

            // 勝利数ランキング
            case RankingType.WINS:
                this.entries = [...records].sort(
                    (a, b) => b.wins - a.wins
                );
                break;

            // 最大連勝数ランキング
            case RankingType.MAX_STREAK:
                this.entries = [...records].sort(
                    (a, b) => b.maxStreak - a.maxStreak
                );
                break;

            // レートランキング
            case RankingType.RATE:
                this.entries = [...records].sort(
                    (a, b) => b.rate - a.rate
                );
                break;

            default:
                this.entries = [];
                break;
        }

        return this.entries;
	}

	// ランキング情報を取得する
	getRanking() {
        return this.entries;
	}
}

export default Ranking;
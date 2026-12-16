// 対戦の進行状態
const BattleStatus = Object.freeze({
	WAITING_JOIN: "WAITING_JOIN",
	SELECTING: "SELECTING",
	RESOLVING: "RESOLVING",
	FINISHING: "FINISHING"
});

module.exports = BattleStatus;
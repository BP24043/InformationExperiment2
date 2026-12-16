// 対戦の終了理由
const EndReason = Object.freeze({
	KNOCKOUT: "KNOCKOUT",
	TURN_LIMIT: "TURN_LIMIT",
	DISCONNECTED: "DISCONNECTED",
	FORFEIT: "FORFEIT"           //降参
});

module.exports = EndReason;
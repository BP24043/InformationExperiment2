export class EventResult {
    constructor(statusType, statusUp, gainedPoints, comment) {
        this.statusType = statusType;     // 上がる能力値
        this.statusUp = statusUp;         // 上がる量
        this.gainedPoints = gainedPoints; // 自分で振れるポイント
        this.comment = comment;
    }
}
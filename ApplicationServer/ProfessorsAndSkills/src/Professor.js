import { StatusType } from "./StatusType.js";

export class Professor {
    constructor() {
        this.type = "";
        this.name = "";
        this.attack = 100;
        this.defense = 20;
        this.maxHp = 100;
        this.hp = 100;
        this.speed = 100;
        this.accuracy = 40;
        this.criticalRate = 10;
        this.rank = "";
        this.setSkills = [];
    }

    /*
     * ステータスに値を加算
     */
    addStatus(statusType, points) {
        switch (statusType) {
            case StatusType.HP:
                this.hp = Math.min(this.hp + points, this.maxHp);
                break;
            case StatusType.ATTACK:
                this.attack += points;
                break;
            case StatusType.DEFENSE:
                this.defense += points;
                break;
            case StatusType.SPEED:
                this.speed += points;
                break;
            case StatusType.CRITICAL_RATE:
                this.criticalRate += points;
                break;
            case StatusType.ACCURACY:
                this.accuracy += points;
                break;
            default:
                throw new Error(`Unknown status type: ${statusType}`);
        }
    }

    /*
     * ユーザが選択したスキルをセットする
     */
    setSkill(skill) {
        this.setSkills.push(skill);
    }

    /*
     * ダメージを受ける処理
     */
    takeDamage(damage) {
        this.hp = Math.max(this.hp - damage, 0);
    }

    /*
     * ユーザが入力した名前をセットする
     */
    setName(name) {
        this.name = name;
    }

    /*
     * ユーザが入力した名前をゲットする
     */
    getName() {
        return this.name;
    }

    /*
     * ユーザが選択したタイプをゲットする
     */
    getType() {
        return this.type;
    }

    /*
     * ステータス値をゲットする
     */
    getStatus(statusType) {
        switch (statusType) {
            case StatusType.HP:
                return this.hp;
            case StatusType.MAXHP:
                return this.maxHp;
            case StatusType.ATTACK:
                return this.attack;
            case StatusType.DEFENSE:
                return this.defense;
            case StatusType.SPEED   :
                return this.speed;
            case StatusType.CRITICAL_RATE:
                return this.criticalRate;
            case StatusType.ACCURACY:
                return this.accuracy;
            default:
                throw new Error("Invalid status type: " + statusType);
        }
    }
}
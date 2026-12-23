export class Professor {
    constructor() {
        this.type = "";
        this.name = "";
        this.attack = 0;
        this.defense = 0;
        this.hp = 0;
        this.speed = 0;
        this.accuracy = 0;
        this.criticalRate = 0;
        this.rank = "";
        this.setSkills = [];
    }

    /*
     * ステータスに値を加算
     */
    addStatus(statusType, points) {
        switch (statusType) {
            case "HP":
                this.hp += points;
                break;
            case "ATTACK":
                this.attack += points;
                break;
            case "DEFENSE":
                this.defense += points;
                break;
            case "SPEED":
                this.speed += points;
                break;
            case "CRITICAL_RATE":
                this.criticalRate += points;
                break;
            case "ACCURACY":
                this.accuracy += points;
                break;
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
        this.hp -= damage;

        if (this.hp < 0) {
            this.hp = 0;
        }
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
            case "HP":
                return this.hp;
            case "ATTACK":
                return this.attack;
            case "DEFENSE":
                return this.defense;
            case "SPEED":
                return this.speed;
            case "CRITICAL_RATE":
                return this.criticalRate;
            case "ACCURACY":
                return this.accuracy;
            default:
                throw new Error("Invalid status type: " + statusType);
        }
    }
}
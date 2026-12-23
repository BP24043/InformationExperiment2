export class Professor {
    // Professor.js のクラス内
    constructor({ type, name, hp, attack, defense, speed, accuracy, criticalRate, rank, skills = [] }) {
        this.type = type;
        this.name = name;
        this.maxHp = hp;
        this.hp = hp; // 対戦開始時は満タン
        this.attack = attack;
        this.defense = defense;
        this.speed = speed;
        this.accuracy = accuracy;
        this.criticalRate = criticalRate;
        this.rank = rank;
        this.skills = skills;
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
     * ユーザが選択したタイプをセットする
     */
    setType(type) {
        this.type = type;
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
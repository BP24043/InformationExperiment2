export class Skill {
    constructor(skillName, maxUses) {
        this.skillName = skillName;
        this.maxUses = maxUses;
        this.usedCount = 0;
    }

    /** 技使用回数を超えていないか判定 */
    canUse() {
        return this.usedCount < this.maxUses;
    }

    /** 技を使う */
    use(user, target) {
        if (!this.canUse()) {
            throw new Error("No uses left for this skill.");
        }
        this.usedCount++;
        this.executeEffect(user, target);
    }

    /** 効果を実行　サブクラスで上書き*/
    executeEffect(user, target) {
        throw new Error("executeEffect is not implemented.");
    }
}
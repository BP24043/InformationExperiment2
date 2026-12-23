class Skill {
    constructor(skillName, maxUses) {
        this.skillName = skillName;
        this.maxUses = maxUses;
        this.currentUses = 0;
    }

    /*
     * 技使用回数を超えていないか判定
     */
    canUse() {
        return this.currentUses < this.maxUses;
    }

    /*
     * 効果を実行
     */
    executeEffect() {
        if (this.canUse()) {
            this.currentUses++;
        } else {
            throw new Error("No uses left for this skill.");
        }
    }
}
import { Skill } from './Skill.js';

export class HealSkill extends Skill {

    constructor(skillName, maxUses, healPercentage) {
        super(skillName, maxUses);
        this.healPercentage = healPercentage;
    }

    executeEffect(user, target) {
        const amount = Math.floor(user.maxHp * this.healPercentage / 100);
        user.addStatus(StatusType.HP, amount);
    }

}